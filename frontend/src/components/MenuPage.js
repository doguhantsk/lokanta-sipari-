import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MenuPage.css';

const API_URL = 'http://localhost:3001/api';

function MenuPage({ tableNumber, onTableNumberChange, onOrderSubmit, socket, onBackToStart }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [totalPrice, setTotalPrice] = useState(0);
  const [tableInput, setTableInput] = useState(tableNumber || '');

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  useEffect(() => {
    calculateTotal();
  }, [cart]);

  const loadCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
      if (response.data.length > 0) {
        setSelectedCategory(response.data[0]);
      }
    } catch (error) {
      console.error('Kategoriler yüklenemedi:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/products`);
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Ürünler yüklenemedi:', error);
      setLoading(false);
    }
  };

  const getProductsByCategory = () => {
    if (!selectedCategory) return [];
    return products.filter(p => p.category === selectedCategory);
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item.id === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const calculateTotal = () => {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setTotalPrice(total);
  };

  const handleSubmitOrder = () => {
    if (cart.length === 0) {
      alert('Lütfen en az bir ürün seçiniz');
      return;
    }
    if (!tableInput || tableInput === '') {
      alert('Lütfen masa numarası giriniz');
      return;
    }
    const tableNum = parseInt(tableInput);
    if (isNaN(tableNum) || tableNum <= 0) {
      alert('Geçerli bir masa numarası giriniz (sayı)');
      return;
    }
    onTableNumberChange(tableNum);
    onOrderSubmit(cart, notes, tableNum);
  };

  if (loading) {
    return <div className="loading">Yükleniyor...</div>;
  }

  const categoryProducts = getProductsByCategory();

  return (
    <div className="menu-page">
      <div className="menu-container">
        <div className="menu-header">
          <h1>🍽️ Menü</h1>
          <div className="header-right">
            <div className="table-input-group">
              <label>Masa Numarası:</label>
              <input
                type="number"
                value={tableInput}
                onChange={(e) => setTableInput(e.target.value)}
                placeholder="Masa no"
                min="1"
              />
            </div>
            <button className="back-btn" onClick={onBackToStart}>
              ← Geri
            </button>
          </div>
        </div>

        <div className="menu-content">
          <div className="categories">
            <h3>Kategoriler</h3>
            <div className="category-list">
              {categories.map(category => (
                <button
                  key={category}
                  className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="products">
            <h3>{selectedCategory}</h3>
            <div className="products-grid">
              {categoryProducts.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-info">
                    <h4>{product.name}</h4>
                    <p className="product-description">{product.description}</p>
                    <div className="product-footer">
                      <span className="price">{product.price} ₺</span>
                      <button
                        className="add-btn"
                        onClick={() => addToCart(product)}
                      >
                        + Sepete Ekle
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cart-sidebar">
            <div className="cart-header">
              <h3>🛒 Sipariş ({cart.length})</h3>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <p className="empty-cart">Sepet boş</p>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="item-details">
                      <h5>{item.name}</h5>
                      <p>{item.price} ₺</p>
                    </div>
                    <div className="quantity-control">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="notes-section">
              <label>Özel İstek</label>
              <textarea
                placeholder="Örn: Çok acılı, az soğuk vb..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={200}
              />
            </div>

            <div className="cart-total">
              <span>Toplam:</span>
              <span className="total-amount">{totalPrice.toFixed(2)} ₺</span>
            </div>

            <button
              className="submit-order-btn"
              onClick={handleSubmitOrder}
              disabled={cart.length === 0}
            >
              SİPARİŞ VER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuPage;
