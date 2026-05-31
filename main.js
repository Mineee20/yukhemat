let dataTransaksi = [];
let idEdit = null;

const STORAGE_KEY = "EXPENSE_TRACKER_DATA";
const updateEvent = "transaction:updated";

const form = document.getElementById("transactionForm");
const inputJudul = document.getElementById("transactionFormTitleInput");
const inputNominal = document.getElementById("transactionFormAmountInput");
const inputTanggal = document.getElementById("transactionFormDateInput");
const inputTipe = document.getElementById("transactionFormTypeSelect");

const incomeList = document.getElementById("incomeList");
const expenseList = document.getElementById("expenseList");

const searchInput = document.getElementById("searchTransactionFormTitleInput");

function buatId() {
  return Date.now();
}

function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dataTransaksi));
}

function ambilData() {
  const data = localStorage.getItem(STORAGE_KEY);

  if (data) {
    dataTransaksi = JSON.parse(data);
  }

  document.dispatchEvent(new Event(updateEvent));
}

function updateRingkasan() {
  let pemasukan = 0;
  let pengeluaran = 0;

  for (const item of dataTransaksi) {
    if (item.type === "income") {
      pemasukan += item.amount;
    } else {
      pengeluaran += item.amount;
    }
  }

  const saldo = pemasukan - pengeluaran;

  document.querySelector(".tracker-summary__balance-amount").textContent =
    "Rp " + saldo.toLocaleString("id-ID");

  document.querySelector(".tracker-summary__stat-amount--income").textContent =
    "Rp " + pemasukan.toLocaleString("id-ID");

  document.querySelector(".tracker-summary__stat-amount--expense").textContent =
    "Rp " + pengeluaran.toLocaleString("id-ID");
}

function tampilkanData(data = dataTransaksi) {
  incomeList.innerHTML = "";
  expenseList.innerHTML = "";

  for (const item of data) {
    const card = document.createElement("div");
    card.className = "tracker-transaction-item";
    card.setAttribute("data-testid", "transactionItem");

    const icon = document.createElement("div");
    icon.className = "tracker-transaction-item__icon";

    if (item.type === "income") {
      icon.classList.add("tracker-transaction-item__icon--income");
      icon.textContent = "💰";
    } else {
      icon.classList.add("tracker-transaction-item__icon--expense");
      icon.textContent = "💸";
    }

    const detail = document.createElement("div");
    detail.className = "tracker-transaction-item__detail";

    const judul = document.createElement("div");
    judul.className = "tracker-transaction-item__title";
    judul.setAttribute("data-testid", "transactionTitle");
    judul.textContent = item.title;

    const tanggal = document.createElement("div");
    tanggal.className = "tracker-transaction-item__date";
    tanggal.setAttribute("data-testid", "transactionDate");
    tanggal.textContent = item.date;

    detail.appendChild(judul);
    detail.appendChild(tanggal);

    const kanan = document.createElement("div");
    kanan.className = "tracker-transaction-item__right";

    const nominal = document.createElement("div");
    nominal.className = "tracker-transaction-item__amount";
    nominal.setAttribute("data-testid", "transactionAmount");

    if (item.type === "income") {
      nominal.classList.add("tracker-transaction-item__amount--income");
      nominal.textContent = "+ Rp " + item.amount.toLocaleString("id-ID");
    } else {
      nominal.classList.add("tracker-transaction-item__amount--expense");
      nominal.textContent = "- Rp " + item.amount.toLocaleString("id-ID");
    }

    const tombol = document.createElement("div");
    tombol.className = "tracker-transaction-item__actions";

    const btnEdit = document.createElement("button");
    btnEdit.className = "tracker-transaction-item__btn";
    btnEdit.textContent = "Edit";

    btnEdit.addEventListener("click", function () {
      editData(item.id);
    });

    const btnHapus = document.createElement("button");
    btnHapus.className = "tracker-transaction-item__btn";
    btnHapus.textContent = "Hapus";

    btnHapus.addEventListener("click", function () {
      hapusData(item.id);
    });

    const btnUbah = document.createElement("button");
    btnUbah.className = "tracker-transaction-item__btn";
    btnUbah.textContent = "Ubah Tipe";

    btnUbah.addEventListener("click", function () {
      ubahTipe(item.id);
    });

    tombol.appendChild(btnEdit);
    tombol.appendChild(btnHapus);
    tombol.appendChild(btnUbah);

    kanan.appendChild(nominal);
    kanan.appendChild(tombol);

    card.appendChild(icon);
    card.appendChild(detail);
    card.appendChild(kanan);

    if (item.type === "income") {
      incomeList.appendChild(card);
    } else {
      expenseList.appendChild(card);
    }
  }
}

function hapusData(id) {
  dataTransaksi = dataTransaksi.filter(function (item) {
    return item.id !== id;
  });

  simpanData();
  document.dispatchEvent(new Event(updateEvent));
}

function editData(id) {
  const data = dataTransaksi.find(function (item) {
    return item.id === id;
  });

  if (!data) return;

  inputJudul.value = data.title;
  inputNominal.value = data.amount;
  inputTanggal.value = data.date;
  inputTipe.value = data.type;

  idEdit = id;

  document.querySelector(
    '[data-testid="transactionFormSubmitButton"]',
  ).textContent = "Update";
}

function ubahTipe(id) {
  const data = dataTransaksi.find(function (item) {
    return item.id === id;
  });

  if (!data) return;

  if (data.type === "income") {
    data.type = "expense";
  } else {
    data.type = "income";
  }

  simpanData();
  document.dispatchEvent(new Event(updateEvent));
}

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const judul = inputJudul.value.trim();
  const nominal = Number(inputNominal.value);
  const tanggal = inputTanggal.value;
  const tipe = inputTipe.value;

  if (judul === "") {
    alert("Keterangan tidak boleh kosong");
    return;
  }

  if (nominal < 1) {
    alert("Nominal harus lebih dari 0");
    return;
  }

  if (idEdit !== null) {
    const data = dataTransaksi.find(function (item) {
      return item.id === idEdit;
    });

    if (data) {
      data.title = judul;
      data.amount = nominal;
      data.date = tanggal;
      data.type = tipe;
    }

    idEdit = null;

    document.querySelector(
      '[data-testid="transactionFormSubmitButton"]',
    ).textContent = "Simpan";
  } else {
    dataTransaksi.push({
      id: buatId(),
      title: judul,
      amount: nominal,
      date: tanggal,
      type: tipe,
    });
  }

  simpanData();
  form.reset();

  document.dispatchEvent(new Event(updateEvent));
});

searchInput.addEventListener("input", function () {
  const keyword = this.value.toLowerCase();

  if (keyword === "") {
    tampilkanData();
    return;
  }

  const hasil = dataTransaksi.filter(function (item) {
    return item.title.toLowerCase().includes(keyword);
  });

  tampilkanData(hasil);
});

document
  .getElementById("searchTransactionForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();
  });

document.addEventListener(updateEvent, function () {
  tampilkanData();
  updateRingkasan();
});

document.addEventListener("DOMContentLoaded", function () {
  ambilData();
});
