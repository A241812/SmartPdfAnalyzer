let scale = 1.5;
console.log("Smart PDF Analyzer Started");
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const PdfFile= document.getElementById("pdfFile");
const fileInfo= document.getElementById("fileInfo");
const pageInfo = document.getElementById("pageInfo");
const canvas = document.getElementById("pdfCanvas");
const metadataDiv = document.getElementById("metadata");
const zoomLevel = document.getElementById("zoomLevel");
const zoomIn = document.getElementById("zoomIn");
const zoomOut = document.getElementById("zoomOut");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const searchResult = document.getElementById("searchResult");
const ctx = canvas.getContext("2d"); //ctx for drawing pen
const totalPages = document.getElementById("totalPages");
const totalWords = document.getElementById("totalWords");
const totalCharacters = document.getElementById("totalCharacters");
const readingTime = document.getElementById("readingTime");
const averageWordPerPage = document.getElementById("averageWordPerPage");
const themeBtn = document.getElementById("themeBtn"); 
const downloadReport = document.getElementById("downloadReport");
const imageFile= document.getElementById("imageFile");
const convertImage= document.getElementById("convertImage");
let pdfDocument = null ;
let currentPage = 1;
let pdfText = "";//sotre whole text of pdf
async function renderPage(pageNumber) {
     const page = await pdfDocument.getPage(pageNumber);
     const viewport = page.getViewport({scale:scale});
               canvas.height = viewport.height;
               canvas.width = viewport.width;
               await page.render({
                  canvasContext:ctx,
                  viewport:viewport
               }).promise;
               pageInfo.textContent = `Page ${pageNumber} of ${pdfDocument.numPages}` ;
               zoomLevel.textContent = Math.round(scale/1.5*100)+"%";
            }   
async function extractText(){
    pdfText = "";
    for(let i = 1;i <= pdfDocument.numPages; i++){
        const page = await pdfDocument.getPage(i);
        const textContent = await page.getTextContent();
        const text = textContent.items.map(item => item.str).join(" ");
        pdfText += text + " ";
    }
}
function updateStatistics(){
    totalPages.textContent= pdfDocument.numPages; //show total pages
    const words = pdfText.trim().split(/\s+/); //sentences ko words me split kerta h
    totalWords.textContent= words.length;
    totalCharacters.textContent= pdfText.length; // for character count
    const minutes = Math.ceil(words.length/200);
    readingTime.textContent = minutes + " min";
    averageWordPerPage.textContent = (words.length/pdfDocument.numPages).toFixed(2);
}
function generateReport(){
    const report = ` SMART PDF ANALYZER REPORT
    ========================================
    File Name : ${PdfFile.files[0].name}
    Total Pages: ${pdfDocument.numPages}
    Total Word : ${totalWords.textContent}
    Total Characters :${totalCharacters.textContent}
    Reading Time :${readingTime.textContent}
    Generated on : ${new Date().toLocaleString()}
    `;
    const blob = new Blob([report],{    //blob make for  temporary file in browser
        type:"text/plain"
    });
    const link = document.createElement("a");
    link.href=URL.createObjectURL(blob);
    link.download="PDF_Report.txt";
    document.body.appendChild(link);
    link.click();  //start downloading.
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
}
PdfFile.addEventListener("change",function(){
    const file= PdfFile.files[0];
        if(file){
             if(file.type !== "application/pdf"){
              alert("Please upload a valid PDF file.");
              return;
             }  
        fileInfo.innerHTML= `<h3 >File Information</h3>
        <p>Name:${file.name}</p>
        <p>Size:${(file.size/1024).toFixed(2)}KB</p>
        <p>Type :${file.type}</p> 
        `; 
        const reader = new FileReader();
        reader.onload = async function () {
            const typedArray = new Uint8Array(this.result);
            const pdf = await pdfjsLib.getDocument(typedArray).promise;
            pdfDocument = pdf ;
            await renderPage(currentPage);
            await extractText();
            updateStatistics();
            const metadata = await pdf.getMetadata();
            metadataDiv.innerHTML = `<h3>Document Information</h3>
            <p><strong>Title:</strong>${metadata.info.Title || "N/A"}</p>
            <p><strong>Author:</strong>${metadata.info.Author || "N/A"}</p>
            <p><strong>Subject:</strong>${metadata.info.Subject || "N/A"}</p>
            <p><strong>Creator:</strong>${metadata.info.Creator || "N/A"}</p>
            <p><strong>Producer:</strong>${metadata.info.Producer || "N/A"}</p>
            <p><strong>Creation_Date:</strong>${metadata.info.CreationDate || "N/A"}</p>
            <p><strong>Modification_Date:</strong>${metadata.info.ModDate || "N/A"}</p>
            
                `;
               
        };
        reader.readAsArrayBuffer(file);
    
        }
    
});
document.getElementById("prevBtn").onclick = () => {
    if(currentPage>1){
        currentPage--;
        renderPage(currentPage);
    }
};
document.getElementById("nextBtn").onclick=()=> {
    if(currentPage<pdfDocument.numPages){
        currentPage++;
        renderPage(currentPage);
    }
};
zoomIn.onclick = () =>{
    if(scale < 3){ 
     scale += 0.25;
     renderPage(currentPage);
    } 
};
zoomOut.onclick = () => {
    if(scale > 0.5){ 
      scale -= 0.25;
      renderPage(currentPage);
    }
}; 
themeBtn.onclick = () => {
    document.body.classList.toggle("dark-mode");
    if(document.body.classList.contains("dark-mode")){ //check dark mode off ya on 
        themeBtn.textContent = "Light-mode";
    }
    else {
        themeBtn.textContent = "Dark-mode";
    }
};
searchBtn.onclick =()=>{
    const keyword = searchInput.value.toLowerCase();
    if(keyword === "" ){
        searchResult.textContent = "please enter a word.";
        return;
    }
    if(pdfText.toLowerCase().includes(keyword)){
        searchResult.textContent = "word found";
    }
    else{
        searchResult.textContent = "not found";
    }
};   
downloadReport.onclick = () =>{
  if(pdfDocument){
    alert("button working");
    generateReport();
  }
  else{
    alert("Please upload a PDF first.")
  }
};
convertImage.onclick =() =>{
    const file = imageFile.files[0];
    if(!file){
        alert("Please  select an image.");
        return;
    }
    const reader =  new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function(){
            const {jsPDF} = window.jspdf;
            const pdf = new jsPDF();
            pdf.addImage(img,"JPEG" , 10 , 10 , 190 , 0);
            pdf.save("Convert_Image.pdf");
            alert("successfull");
        };
        img.src=e.target.result;
    };
    reader.readAsDataURL(file);
};
