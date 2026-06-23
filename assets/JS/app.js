const cl = console.log;

const todoForm = document.getElementById("todoForm");
const title = document.getElementById("title");
const completed = document.getElementById("completed");
const userId = document.getElementById("userId");
const cardContaier = document.getElementById("cardContaier");

const addBtnn = document.getElementById("addbt");
const updatBtn = document.getElementById("updatId");

let TodoArr = [];
let baseURl = "https://jsonplaceholder.typicode.com";

function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

let spinner = document.getElementById("spinner");

function makeApicall(method, apiUrl, body = null, successcb, errorcb) {
  body = body ? JSON.stringify(body) : null;

  spinner.classList.remove("d-none");

  let xhr = new XMLHttpRequest();

  xhr.open(method, apiUrl);
  xhr.send(body);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status <= 299) {
      let res = JSON.parse(xhr.response);
      if (method === "GET") {
        successcb(res);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else if (method === "POST") {
        let obj = { ...JSON.parse(body), id: res.id };
        successcb(obj);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else if (method === "PATCH") {
        successcb(JSON.parse(body));
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else {
        successcb();
      }
    } else {
      snackbar("something wents wrong", "error");
    }
    spinner.classList.add("d-none");
  };
}

makeApicall("GET", `${baseURl}/todos`, null, creatposts, snackbar);

function creatposts(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
    <div class="col-md-3 mt-4"  id="${ele.id}">
            <div class="card shadow">
              <div class="card-header" data-toggle="tooltip" data-placement="top" title="${ele.title}">
                <h2>${ele.title}</h2>
              </div>
              <div class="card-body ">
                <p class="bg-light  border border-danger rounded text-center">${ele.completed}</p>
              </div>
              <div class="card-footer d-flex justify-content-between" >
              <button class="btn   border-info" onclick="onEdit(this)"><i class="fa-solid fa-pen-to-square text-info"></i></button>
              <button class="btn  border-danger" onclick="onDelete(this)"><i class="fa-solid text-danger fa-trash-can"></i></button>
          </div>
            </div>
      </div>
    
    `;
  });

  cardContaier.innerHTML = result;
}

function onsubmitHandalar(ele) {
  ele.preventDefault();

  let newObj = {
    title: title.value,
    completed: completed.value,
    userId: userId.value,
  };

  let postUrl = `${baseURl}/todos`;

  makeApicall("POST", postUrl, newObj, creatsingleCard, snackbar);
}

function creatsingleCard(newObj) {
  let div = document.createElement("div");

  div.className = "col-md-3 mt-4";
  div.id = newObj.id;
  div.innerHTML = `
  <div class="card">
            <div class="card-header" data-toggle="tooltip" data-placement="top" title="${newObj.title}">
              <h2>${newObj.title}</h2>
            </div>
            <div class="card-body">
              <p  class="bg-light  border border-danger rounded text-center">${newObj.completed}</p>
            </div>
            <div class="card-footer d-flex justify-content-between">
            <button class="btn  border-info" onclick="onEdit(this)" > <i class="fa-solid fa-pen-to-square text-info"></i></button>
            <button class="btn  border-danger" onclick="onDelete(this)"><i class="fa-solid text-danger fa-trash-can"></i></button>
        </div>
            </div>
            </div>

  `;

  cardContaier.prepend(div);
  todoForm.reset();

  snackbar("The post is added Successfully ", "success");
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-3").id;

  localStorage.setItem("editId", editId);
  let editUrl = `${baseURl}/todos/${editId}`;

  makeApicall("GET", editUrl, null, patchData, snackbar);
}

function patchData(res) {
  let editObj = res;

  todoForm.classList.remove("d-none");

  title.value = editObj.title;
  completed.value = editObj.completed;
  userId.value = editObj.userId;

  addBtnn.classList.add("d-none");
  updatBtn.classList.remove("d-none");

  todoForm.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function onupdateHandalar() {
  let updateId = localStorage.getItem("editId");
  let updateUrl = `${baseURl}/todos/${updateId}`;

  let updateObj = {
    title: title.value,
    completed: completed.value,
    userId: userId.value,
    id: updateId,
  };

  makeApicall("PATCH", updateUrl, updateObj, updateOnUI, snackbar);
}

function updateOnUI(body) {
  let updateID = localStorage.getItem("editId");
  let div = document.getElementById(updateID);
  div.className = "col-md-3 mt-4";
  div.innerHTML = `
  <div class="card ">
            <div class="card-header" data-toggle="tooltip" data-placement="top" title="${body.title}">
              <h2>${body.title}</h2>
            </div>
            <div class="card-body">
              <p>${body.completed}</p>
            </div>
            <div class="card-footer d-flex justify-content-between">
            <button class="btn  border-info"  onclick="onEdit(this)">  <i class="fa-solid fa-pen-to-square text-info"></i></button>
            <button class="btn  border-danger" onclick="onDelete(this)"><i class="fa-solid text-danger fa-trash-can"></i></button>
        </div>
            </div>
  `;
  addBtnn.classList.remove("d-none");
  updatBtn.classList.add("d-none");

  todoForm.reset();
  snackbar("Post Updated Successfully", "success");

  div.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });

  div.classList.add("highlight");

  setTimeout(() => {
    div.classList.remove("highlight");
  }, 2000);
}

function onDelete(ele) {
  Swal.fire({
    title: "Are you sure?",
    text: "You want to delete it ",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      let removeId = ele.closest(".col-md-3").id;

      localStorage.setItem("removeId", removeId);

      let removeURL = `${baseURl}/todos/${removeId}`;

      makeApicall("DELETE", removeURL, null, onDeleteFun, snackbar);
      snackbar("Card delete successfully..", "success");
    } else {
      snackbar("you canceled it ");
    }
  });
}

function onDeleteFun() {
  let deleteId = localStorage.getItem("removeId");
  document.getElementById(deleteId).remove();
}

todoForm.addEventListener("submit", onsubmitHandalar);
updatBtn.addEventListener("click", onupdateHandalar);
