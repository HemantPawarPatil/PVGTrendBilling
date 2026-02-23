/* ===== DATE & TIME ===== */
function updateDateTime(){
    const now=new Date();
    document.getElementById("currentDate").innerText = now.toLocaleDateString("en-IN");
    document.getElementById("currentTime").innerText = now.toLocaleTimeString("en-IN");
}
setInterval(updateDateTime,1000);
updateDateTime();

/* ===== PRODUCTS ===== */
const products=[
    {barcode:"1001",name:"Bhugol plane Shirt",price:749},
     {barcode:"1002",name:"Bhugol Print Shirt",price:785},
      {barcode:"1003",name:"Bhugol Checks Shirt",price:749},
       {barcode:"1004",name:"Lining Shirt",price:785},
        {barcode:"1005",name:"Primium Shirt",price:1299},
    {barcode:"1006",name:"KoreanFit Denim Jeans",price:1757},
      {barcode:"1007",name:"J&K Denim Jeans",price:999},
       {barcode:"1008",name:"HRK Denim Jeans",price:949},
       {barcode:"1009",name:"Cotten Cargo Pant",price:849},
       {barcode:"1010",name:"Track Pant",price:549},
       {barcode:"1011",name:"Men Shorts",price:349},
    {barcode:"1012",name:"AfterNine  Formal Trouser",price:1499},
    {barcode:"1013",name:"BHUGOL Printed T-Shirt",price:549},
    {barcode:"1014",name:"CK T-Shirt",price:699},
    {barcode:"1015",name:"POLO Primium T-Shirt",price:849},
     {barcode:"1016",name:"POLO T-Shirt",price:499},
     {barcode:"1017",name:"Primium RoundNeck T-Shirt",price:649},
     {barcode:"1018",name:"RoundNeck T-Shirt",price:649},
    {barcode:"1019",name:"HOODIE",price:649},
    {barcode:"1020",name:"wINTER jACKET",price:999},
    {barcode:"1021",name:"Trunks ",price:230},
    {barcode:"1022",name:"Macho pack of 2  Size=80",price:341},
    {barcode:"1023",name:"Macho pack of 2  Size=85",price:349},
    {barcode:"1024",name:"Macho pack of 2  Size=90",price:365},
    {barcode:"1025",name:"Macho pack of 2  Size=95",price:407},
    {barcode:"1026",name:"Macho pack of 2  Size=100",price:449}
];

// Initialize cart from SESSION storage
let cart = JSON.parse(sessionStorage.getItem("currentCart")) || {};

/* ===== DOM ELEMENTS ===== */
const barcodeInput=document.getElementById("barcodeInput");
const billBody=document.getElementById("billBody");
const subtotalEl=document.getElementById("subtotal");
const discountInput=document.getElementById("discountInput"); // New Input
const discountValEl=document.getElementById("discountVal");
const grandTotalEl=document.getElementById("grandTotal");
const customerName=document.getElementById("customerName");
const customerMobile=document.getElementById("customerMobile");

/* ===== INITIAL LOAD ===== */
if(sessionStorage.getItem("custName")) customerName.value = sessionStorage.getItem("custName");
if(sessionStorage.getItem("custMobile")) customerMobile.value = sessionStorage.getItem("custMobile");
// Load saved discount %
if(sessionStorage.getItem("discountRate")) discountInput.value = sessionStorage.getItem("discountRate");

renderBill();

/* ===== EVENT LISTENERS ===== */
customerName.addEventListener("input", () => sessionStorage.setItem("custName", customerName.value));
customerMobile.addEventListener("input", () => sessionStorage.setItem("custMobile", customerMobile.value));

// Listen for DISCOUNT changes
discountInput.addEventListener("input", () => {
    sessionStorage.setItem("discountRate", discountInput.value);
    renderBill();
});

barcodeInput.addEventListener("keypress",e=>{
    if(e.key==="Enter"){
        addProduct(barcodeInput.value.trim());
        barcodeInput.value="";
    }
});

/* ===== FUNCTIONS ===== */
function addProduct(barcode){
    const product=products.find(p=>p.barcode===barcode);
    if(!product){
        alert("Product not found!");
        return;
    }
    cart[barcode] ? cart[barcode].qty++ : cart[barcode]={name:product.name,price:product.price,qty:1};
    saveCartToSession();
    renderBill();
}

function renderBill(){
    billBody.innerHTML="";
    let subtotal=0;

    for(let key in cart){
        const item=cart[key];
        const total=item.price*item.qty;
        subtotal+=total;
        billBody.innerHTML+=`
        <tr>
            <td>${item.name}</td>
            <td>${item.price}</td>
            <td>${item.qty}</td>
            <td>${total}</td>
        </tr>`;
    }

    // New Discount Logic
    let discPerc = parseFloat(discountInput.value) || 0;
    const discountAmount = subtotal * (discPerc / 100);
    const grandTotal = subtotal - discountAmount;

    subtotalEl.innerText=subtotal.toFixed(2);
    discountValEl.innerText=discountAmount.toFixed(2);
    grandTotalEl.innerText=grandTotal.toFixed(2);
}

function saveCartToSession() {
    sessionStorage.setItem("currentCart", JSON.stringify(cart));
}

function clearCart() {
    if(confirm("Are you sure you want to clear the current bill?")) {
        resetApp();
    }
}

function resetApp() {
    cart = {};
    sessionStorage.removeItem("currentCart");
    sessionStorage.removeItem("custName");
    sessionStorage.removeItem("custMobile");
    sessionStorage.removeItem("discountRate"); // Clear discount
    
    customerName.value = "";
    customerMobile.value = "";
    discountInput.value = "0";
    renderBill();
    barcodeInput.focus();
}

/* ===== PRINT & SAVE ===== */
function printBill(){
    if(Object.keys(cart).length === 0){ alert("Cart is empty!"); return; }
    if(!customerName.value || !customerMobile.value){ alert("Enter customer details"); return; }

    saveBillToHistory();
    window.print();
    setTimeout(()=>{ resetApp(); }, 1000);
}

function saveBillToHistory() {
    const billData = {
        date: new Date().toLocaleString("en-IN"),
        name: customerName.value,
        mobile: customerMobile.value,
        subtotal: subtotalEl.innerText,
        discount: discountValEl.innerText,
        total: grandTotalEl.innerText
    };
    let history = JSON.parse(localStorage.getItem("pvg_bill_history")) || [];
    history.push(billData);
    localStorage.setItem("pvg_bill_history", JSON.stringify(history));
}

/* ===== HISTORY MODAL ===== */
function toggleHistory() {
    const modal = document.getElementById("historyModal");
    if (modal.style.display === "block") {
        modal.style.display = "none";
    } else {
        showHistoryData();
        modal.style.display = "block";
    }
}

function showHistoryData() {
    const historyBody = document.getElementById("historyBody");
    const history = JSON.parse(localStorage.getItem("pvg_bill_history")) || [];
    historyBody.innerHTML = "";
    
    history.reverse().forEach(bill => {
        historyBody.innerHTML += `
            <tr>
                <td>${bill.date}</td>
                <td>${bill.name}</td>
                <td>${bill.subtotal}</td>
                <td style="color:red">-${bill.discount}</td>
                <td style="font-weight:bold; color:green;">₹${bill.total}</td>
            </tr>
        `;
    });
    if(history.length === 0) historyBody.innerHTML = "<tr><td colspan='5'>No history found.</td></tr>";
}

function clearHistory() {
    if(confirm("Delete all history?")) {
        localStorage.removeItem("pvg_bill_history");
        showHistoryData();
    }
}
window.onclick = function(event) {
    const modal = document.getElementById("historyModal");
    if (event.target == modal) modal.style.display = "none";
}
