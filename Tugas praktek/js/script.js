function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function setSessionData(key, value) {
    sessionStorage.setItem(key, JSON.stringify(value));
}

function getSessionData(key) {
    const data = sessionStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}


function handleLogin(event) {
    if (event) event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showAlert('Mohon isi email dan password!', 'error');
        return false;
    }

    const user = dataPengguna.find(u => u.email === email && u.password === password);

    if (user) {
        setSessionData('currentUser', user);

        window.location.href = 'dashboard.html';
    } else {
        showAlert('Email/password yang anda masukkan salah!', 'error');
    }

    return false;
}


function showAlert(message, type = 'error') {
    const alertBox = document.createElement('div');
    alertBox.className = `alert alert-${type}`;
    alertBox.textContent = message;

    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    const form = document.querySelector('form');
    form.insertBefore(alertBox, form.firstChild);

    setTimeout(() => {
        alertBox.remove();
    }, 3000);
}

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function loadDashboard() {
    const user = getSessionData('currentUser');
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('userName').textContent = user.nama;
    displayGreeting();
    updateTime();
    setInterval(updateTime, 1000);
}

function toggleSubmenu(id, element) {
    const submenu = document.getElementById(id);
    submenu.classList.toggle('show');
    element.classList.toggle('active');
}

function displayGreeting() {
    const hour = new Date().getHours();
    let greeting;

    if (hour >= 3 && hour < 11) {
        greeting = 'Selamat Pagi';
    } else if (hour >= 11 && hour < 15) {
        greeting = 'Selamat Siang';
    } else if (hour >= 15 && hour < 19) {
        greeting = 'Selamat Sore';
    } else {
        greeting = 'Selamat Malam';
    }

    const user = getSessionData('currentUser');
    document.getElementById('greetingText').textContent = `${greeting}, ${user.nama}!`;
}

function updateTime() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('currentTime').textContent = now.toLocaleDateString('id-ID', options);
}

function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

function searchTracking() {
    const nomorDO = document.getElementById('nomorDO').value;

    if (!nomorDO) {
        alert('Mohon masukkan nomor Delivery Order!');
        return;
    }

    const trackingData = dataTracking[nomorDO];

    if (!trackingData) {
        document.getElementById('trackingResult').innerHTML = `
            <div class="alert alert-error">
                Data tracking dengan nomor DO ${nomorDO} tidak ditemukan!
            </div>
        `;
        return;
    }

    displayTrackingResult(trackingData);
}

function displayTrackingResult(data) {
    const totalSteps = data.perjalanan.length;
    const progressPercentage = Math.min(100, (totalSteps / 6) * 100);

    const resultHTML = `
        <div class="card">
            <h3>Detail Tracking</h3>
            <hr>
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Nomor DO:</strong> ${data.nomorDO}</p>
                    <p><strong>Nama Mahasiswa:</strong> ${data.nama}</p>
                    <p><strong>Ekspedisi:</strong> ${data.ekspedisi}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Tanggal Kirim:</strong> ${data.tanggalKirim}</p>
                    <p><strong>Jenis Paket:</strong> ${data.paket}</p>
                    <p><strong>Total Pembayaran:</strong> ${data.total}</p>
                </div>
            </div>
            
            <div style="margin: 20px 0;">
                <strong>Status:</strong> ${data.status}
                <div class="progress-container">
                    <div class="progress-bar" style="width: ${progressPercentage}%">
                        ${Math.round(progressPercentage)}%
                    </div>
                </div>
            </div>
            
            <div class="timeline">
                ${data.perjalanan.map(item => `
                    <div class="timeline-item">
                        <small>${item.waktu}</small>
                        <p>${item.keterangan}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    document.getElementById('trackingResult').innerHTML = resultHTML;
}

function loadStockData() {
    const stockContainer = document.getElementById('stockContainer');

    if (!stockContainer) return;

    let html = '';

    dataBahanAjar.forEach((bahan, index) => {
        html += `
            <div class="col-md-4 mb-4">
                <div class="stock-card">
                    <img src="assets/img/${bahan.cover.split('/').pop()}" alt="${bahan.namaBarang}" 
                         onerror="this.src='assets/img/default-book.jpg'">
                    <h4>${bahan.namaBarang}</h4>
                    <p><strong>Kode:</strong> ${bahan.kodeBarang}</p>
                    <p><strong>Lokasi:</strong> ${bahan.kodeLokasi}</p>
                    <p><strong>Edisi:</strong> ${bahan.edisi}</p>
                    <p><strong>Stok:</strong> 
                        <span class="badge ${bahan.stok < 200 ? 'bg-danger' : 'bg-success'}">
                            ${bahan.stok}
                        </span>
                    </p>
                    <button class="btn btn-primary" onclick="editStock(${index})">
                        Edit
                    </button>
                    <button class="btn btn-danger" onclick="deleteStock(${index})">
                        Hapus
                    </button>
                </div>
            </div>
        `;
    });

    stockContainer.innerHTML = html;
}

function addNewStock() {
    const newStockForm = `
        <div id="addStockForm" class="card mb-4">
            <h3>Tambah Bahan Ajar Baru</h3>
            <form onsubmit="return saveNewStock(event)">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Kode Lokasi</label>
                            <input type="text" id="newKodeLokasi" required class="form-control">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Kode Barang</label>
                            <input type="text" id="newKodeBarang" required class="form-control">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Nama Barang</label>
                            <input type="text" id="newNamaBarang" required class="form-control">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Jenis Barang</label>
                            <input type="text" id="newJenisBarang" required class="form-control">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Edisi</label>
                            <input type="text" id="newEdisi" required class="form-control">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Stok</label>
                            <input type="number" id="newStok" required class="form-control">
                        </div>
                    </div>
                </div>
                <button type="submit" class="btn btn-success">Simpan</button>
                <button type="button" class="btn btn-secondary" onclick="cancelAddStock()">Batal</button>
            </form>
        </div>
    `;

    document.getElementById('addStockSection').innerHTML = newStockForm;
}

function saveNewStock(event) {
    event.preventDefault();

    const newStock = {
        kodeLokasi: document.getElementById('newKodeLokasi').value,
        kodeBarang: document.getElementById('newKodeBarang').value,
        namaBarang: document.getElementById('newNamaBarang').value,
        jenisBarang: document.getElementById('newJenisBarang').value,
        edisi: document.getElementById('newEdisi').value,
        stok: parseInt(document.getElementById('newStok').value),
        cover: 'img/default-book.jpg' // Default cover
    };

    dataBahanAjar.push(newStock);
    loadStockData();
    cancelAddStock();

    alert('Bahan ajar baru berhasil ditambahkan!');
}

function cancelAddStock() {
    document.getElementById('addStockSection').innerHTML = '';
}

function deleteStock(index) {
    if (confirm('Apakah Anda yakin ingin menghapus bahan ajar ini?')) {
        dataBahanAjar.splice(index, 1);
        loadStockData();
    }
}

function editStock(index) {
    const bahan = dataBahanAjar[index];

    const editForm = `
        <div id="editStockForm" class="card mb-4">
            <h3>Edit Bahan Ajar</h3>
            <form onsubmit="return saveEditStock(event, ${index})">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Kode Lokasi</label>
                            <input type="text" id="editKodeLokasi" value="${bahan.kodeLokasi}" required class="form-control">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Kode Barang</label>
                            <input type="text" id="editKodeBarang" value="${bahan.kodeBarang}" required class="form-control">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Nama Barang</label>
                            <input type="text" id="editNamaBarang" value="${bahan.namaBarang}" required class="form-control">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Jenis Barang</label>
                            <input type="text" id="editJenisBarang" value="${bahan.jenisBarang}" required class="form-control">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Edisi</label>
                            <input type="text" id="editEdisi" value="${bahan.edisi}" required class="form-control">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label>Stok</label>
                            <input type="number" id="editStok" value="${bahan.stok}" required class="form-control">
                        </div>
                    </div>
                </div>
                <button type="submit" class="btn btn-success">Update</button>
                <button type="button" class="btn btn-secondary" onclick="cancelEdit()">Batal</button>
            </form>
        </div>
    `;

    document.getElementById('editStockSection').innerHTML = editForm;
}

function saveEditStock(event, index) {
    event.preventDefault();

    dataBahanAjar[index] = {
        ...dataBahanAjar[index],
        kodeLokasi: document.getElementById('editKodeLokasi').value,
        kodeBarang: document.getElementById('editKodeBarang').value,
        namaBarang: document.getElementById('editNamaBarang').value,
        jenisBarang: document.getElementById('editJenisBarang').value,
        edisi: document.getElementById('editEdisi').value,
        stok: parseInt(document.getElementById('editStok').value)
    };

    loadStockData();
    cancelEdit();
    alert('Data bahan ajar berhasil diupdate!');
}

function cancelEdit() {
    document.getElementById('editStockSection').innerHTML = '';
}