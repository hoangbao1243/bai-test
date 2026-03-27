let employees = JSON.parse(localStorage.getItem("employees")) || [];
let currentPage = 1;
let pageSize = 10;
let searchKeyword = "";
let sortType = "";

window.onload = function () {
  bindEvents();
  render();
};

function bindEvents() {
  document.getElementById("btnSubmit").onclick = handleSubmit;
  document.getElementById("searchInput").oninput = handleSearch;
  document.getElementById("sortSelect").onchange = handleSort;
  document.getElementById("pageSizeSelect").onchange = handlePageSize;
}

function handleSubmit() {
  let id = document.getElementById("editId").value;
  let name = document.getElementById("inputName").value.trim();
  let dob = document.getElementById("inputDob").value;
  let email = document.getElementById("inputEmail").value.trim();
  let address = document.getElementById("inputAddress").value.trim();

  if (!validate(name, dob, email, id)) return;

  if (id) {
    let index = employees.findIndex(e => e.id == id);
    employees[index] = { id, name, dob, email, address };
    alert("Cập nhật nhân viên thành công!");
  } else {
    let newId = employees.length ? employees[employees.length - 1].id + 1 : 1;
    employees.push({ id: newId, name, dob, email, address });
    alert("Thêm nhân viên thành công!");
  }

  saveData();
  resetForm();
  currentPage = 1;
  render();
}

function validate(name, dob, email, id) {
  if (!name) {
    alert("Tên không được để trống");
    return false;
  }

  if (!dob) {
    alert("Ngày sinh không được để trống");
    return false;
  }

  let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    alert("Email không hợp lệ");
    return false;
  }

  let isDuplicate = employees.some(e => e.email === email && e.id != id);

}

function render() {
  let filtered = filterData();
  let sorted = sortData(filtered);
  let paginated = paginateData(sorted);

  renderTable(paginated.data);
  renderPagination(paginated.total);
  updateInfo(paginated.total, paginated.start, paginated.end);
  updateBadge(paginated.total);
}

function filterData() {
  return employees.filter(e =>
    e.name.toLowerCase().includes(searchKeyword) ||
    e.email.toLowerCase().includes(searchKeyword)
  );
}

function sortData(data) {
  let newData = [...data];

  switch (sortType) {
    case "name_asc":
      newData.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name_desc":
      newData.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "dob_asc":
      newData.sort((a, b) => new Date(a.dob) - new Date(b.dob));
      break;
    case "dob_desc":
      newData.sort((a, b) => new Date(b.dob) - new Date(a.dob));
      break;
  }

  return newData;
}

function paginateData(data) {
  let total = data.length;
  let start = (currentPage - 1) * pageSize;
  let end = start + pageSize;

  return {
    data: data.slice(start, end),
    total,
    start: total === 0 ? 0 : start + 1,
    end: Math.min(end, total)
  };
}

function renderTable(data) {
  let tbody = document.getElementById("tableBody");
  let empty = document.getElementById("emptyState");
  if (data.length === 0) {
    empty.style.display = "block";
    return;
  }

  empty.style.display = "none";

  data.forEach((e, index) => {
    let tr = `
      <tr>
        <td>${(currentPage - 1) * pageSize + index + 1}</td>
        <td>${e.name}</td>
        <td>${formatDate(e.dob)}</td>
        <td>${e.email}</td>
        <td>${e.address || ""}</td>
        <td>
          <button onclick="editEmployee(${e.id})">Sửa</button>
          <button onclick="deleteEmployee(${e.id})">Xóa</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += tr;
  });
}

function editEmployee(id) {
  let e = employees.find(x => x.id == id);

  document.getElementById("editId").value = e.id;
  document.getElementById("inputName").value = e.name;
  document.getElementById("inputDob").value = e.dob;
  document.getElementById("inputEmail").value = e.email;
  document.getElementById("inputAddress").value = e.address;

  document.getElementById("formTitle").innerText = "Cập nhật nhân viên";
  document.getElementById("btnSubmit").innerText = "Lưu thay đổi";
}

function deleteEmployee(id) {
  let e = employees.find(x => x.id == id);

  if (confirm(`Bạn có chắc muốn xóa ${e.name}?`)) {
    employees = employees.filter(x => x.id != id);
    saveData();
    currentPage = 1;
    render();
  }
}

function handleSearch(e) {
  searchKeyword = e.target.value.toLowerCase();
  currentPage = 1;
  render();
}

function handleSort(e) {
  sortType = e.target.value;
  render();
}

function handlePageSize(e) {
  pageSize = parseInt(e.target.value);
  currentPage = 1;
  render();
}
function changePage(page) {
  currentPage = page;
  render();
}
function updateInfo(total, start, end) {
  document.getElementById("pageInfo").innerHTML =
    `Hiển thị <strong>${start}–${end}</strong> trong tổng số <strong>${total}</strong>`;
}

function updateBadge(total) {
  document.getElementById("totalBadge").innerText = `${total} nhân viên`;
}

function formatDate(date) {
  let d = new Date(date);
  return d.toLocaleDateString("vi-VN");
}

function resetForm() {
  document.getElementById("editId").value = "";
  document.getElementById("inputName").value = "";
  document.getElementById("inputDob").value = "";
  document.getElementById("inputEmail").value = "";
  document.getElementById("inputAddress").value = "";

  document.getElementById("formTitle").innerText = "Thêm nhân viên mới";
  document.getElementById("btnSubmit").innerText = "Thêm nhân viên";
}

function saveData() {
  localStorage.setItem("employees", JSON.stringify(employees));
}