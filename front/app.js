// Endereço do back end.
// Rodando no seu PC: http://localhost:3000
// Na AWS: troque pelo IP público da VM do back end, ex: http://3.85.10.20:3000
const API_URL = 'http://localhost:3000';

const productList = document.querySelector('#products');
const addProductForm = document.querySelector('#add-product-form');
const updateSection = document.querySelector('#update-section');
const updateProductForm = document.querySelector('#update-product-form');
const updateProductId = document.querySelector('#update-id');
const updateProductName = document.querySelector('#update-name');
const updateProductDescription = document.querySelector('#update-description');
const updateProductPrice = document.querySelector('#update-price');
const cancelUpdateButton = document.querySelector('#cancel-update');
const searchProductForm = document.querySelector('#search-product-form');
const searchResult = document.querySelector('#search-result');
const message = document.querySelector('#message');

// Mostra um aviso rápido no canto da tela (sucesso ou erro)
function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? 'show error' : 'show';
  setTimeout(() => { message.className = ''; }, 2500);
}

// Monta o "cartão" de um produto (usado na lista e na busca por ID)
function createProductElement(product) {
  const li = document.createElement('li');
  li.className = 'product';

  const info = document.createElement('div');
  info.className = 'product-info';

  const title = document.createElement('strong');
  title.textContent = `#${product.id} · ${product.name}`;

  const description = document.createElement('span');
  description.className = 'product-description';
  description.textContent = product.description || 'Sem descrição';

  const price = document.createElement('span');
  price.className = 'product-price';
  price.textContent = `R$ ${product.price}`;

  info.append(title, description);
  li.append(info, price);
  return li;
}

// GET /products - busca todos os produtos e monta a lista
async function fetchProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);
    const products = await response.json();

    productList.innerHTML = '';

    if (products.length === 0) {
      productList.innerHTML = '<li class="empty">Nenhum produto cadastrado.</li>';
      return;
    }

    products.forEach(product => {
      const li = createProductElement(product);

      const buttons = document.createElement('div');
      buttons.className = 'product-buttons';

      // Botão Editar: preenche o formulário de alteração
      const updateButton = document.createElement('button');
      updateButton.textContent = 'Editar';
      updateButton.className = 'btn btn-secondary';
      updateButton.addEventListener('click', () => {
        updateProductId.value = product.id;
        updateProductName.value = product.name;
        updateProductDescription.value = product.description || '';
        updateProductPrice.value = product.price;
        updateSection.classList.add('editing');
        updateSection.scrollIntoView({ behavior: 'smooth' });
      });

      // Botão Excluir: chama o DELETE
      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Excluir';
      deleteButton.className = 'btn btn-danger';
      deleteButton.addEventListener('click', async () => {
        await deleteProduct(product.id);
        showMessage('Produto excluído!');
        await fetchProducts();
      });

      buttons.append(updateButton, deleteButton);
      li.appendChild(buttons);
      productList.appendChild(li);
    });
  } catch (err) {
    productList.innerHTML = '<li class="empty">Não foi possível conectar ao back end.</li>';
    console.error(err);
  }
}

// POST /products - cadastra um produto (agora com descrição)
async function addProduct(name, description, price) {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price })
  });
  if (!response.ok) throw new Error(await response.text());
  // O back responde texto ("created!!"), por isso .text() e não .json()
  return response.text();
}

// PUT /products/:id - altera um produto
async function updateProduct(id, name, description, price) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price })
  });
  if (!response.ok) throw new Error(await response.text());
  return response.text();
}

// DELETE /products/:id - exclui um produto
async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'DELETE'
  });
  return response.text();
}

// GET /products/:id - busca um produto pelo ID
async function getProductById(id) {
  const response = await fetch(`${API_URL}/products/${id}`);
  const data = await response.json();
  // O back devolve uma lista; pegamos o primeiro item (ou undefined se não achou)
  return data[0];
}

// Formulário de cadastro
addProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = addProductForm.elements['name'].value;
  const description = addProductForm.elements['description'].value;
  const price = addProductForm.elements['price'].value;
  try {
    await addProduct(name, description, price);
    addProductForm.reset();
    showMessage('Produto cadastrado!');
    await fetchProducts();
  } catch (err) {
    showMessage('Erro ao cadastrar produto', true);
    console.error(err);
  }
});

// Formulário de alteração
updateProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await updateProduct(
      updateProductId.value,
      updateProductName.value,
      updateProductDescription.value,
      updateProductPrice.value
    );
    updateProductForm.reset();
    updateSection.classList.remove('editing');
    showMessage('Produto alterado!');
    await fetchProducts();
  } catch (err) {
    showMessage('Erro ao alterar produto', true);
    console.error(err);
  }
});

cancelUpdateButton.addEventListener('click', () => {
  updateProductForm.reset();
  updateSection.classList.remove('editing');
});

// Formulário de consulta por ID
searchProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  const id = document.querySelector('#search-id').value;
  searchResult.innerHTML = '';
  try {
    const product = await getProductById(id);
    if (product) {
      const ul = document.createElement('ul');
      ul.appendChild(createProductElement(product));
      searchResult.appendChild(ul);
    } else {
      searchResult.innerHTML = `<p class="empty">Nenhum produto com ID ${id}.</p>`;
    }
  } catch (err) {
    searchResult.innerHTML = '<p class="empty">Erro ao buscar produto.</p>';
    console.error(err);
  }
});

// Carrega a lista quando a página abre
fetchProducts();
