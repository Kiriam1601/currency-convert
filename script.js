// api chuyển đổi đơn vị
const api = "https://api.exchangerate-api.com/v4/latest/USD";

async function convertCurrency() {
    const amount = parseFloat(document.getElementById('amount').value);
    const fromCurrency = document.getElementById('fromCurrency').value;
    const toCurrency = document.getElementById('toCurrency').value;
    const resultElement = document.getElementById('resultValue');

    // Kiểm tra đầu vào
    if (isNaN(amount) || amount <= 0) {
        resultElement.textContent = 'Please enter a valid amount';
        return;
    }

    // Hiển thị trạng thái đang tải để người dùng biết
    resultElement.textContent = "Calculating...";

    try {
        // 1. Gọi API để lấy dữ liệu
        const response = await fetch(api);
        
        // 2. Chuyển đổi dữ liệu nhận được sang JSON
        const data = await response.json();
        const rates = data.rates;

        // 3. Lấy tỷ giá của 2 loại tiền tệ đang chọn
        // API trả về tỷ giá dựa trên USD (1 USD = x Currency)
        const rateFrom = rates[fromCurrency];
        const rateTo = rates[toCurrency];

        // Kiểm tra nếu API không hỗ trợ loại tiền tệ này (phòng hờ)
        if (!rateFrom || !rateTo) {
            resultElement.textContent = "Currency data not available";
            return;
        }

        // 4. Tính toán
        // Công thức: (Số tiền / Tỷ giá nguồn) * Tỷ giá đích
        // Giải thích: Chia cho rateFrom để quy đổi về USD, sau đó nhân với rateTo để ra tiền đích.
        const convertedAmount = (amount / rateFrom) * rateTo;

        // Định dạng số (ví dụ: 24,500.00)
        const formattedResult = convertedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        // 5. Hiển thị kết quả
        resultElement.textContent = `${formattedResult} ${toCurrency}`;

        //Copy giá trị số đã định dạng vào Clipboard
        await navigator.clipboard.writeText(formattedResult);
        showToast();

    } catch (error) {
        // Xử lý lỗi nếu mất mạng hoặc API hỏng
        console.error("Error fetching exchange rates:", error);
        resultElement.textContent = "Error: Cannot fetch rates.";
    }
}

// Hàm phụ trợ để hiện thông báo Toast
function showToast() {
    const toast = document.getElementById("toast-notification");
    
    // Thêm class 'show' để hiện lên
    toast.className = "show";

    // Sau 2 giây (2000ms) thì xóa class 'show' để ẩn đi
    setTimeout(function(){ 
        toast.className = toast.className.replace("show", ""); 
    }, 2000);
}

// Hàm reset trang tính
function resetForm() {
    document.getElementById('amount').value = '1';
    document.getElementById('fromCurrency').value = 'USD';
    document.getElementById('toCurrency').value = 'VND';
    document.getElementById('resultValue').textContent = '-';
}

document.getElementById('amount').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        convertCurrency();
    }
});