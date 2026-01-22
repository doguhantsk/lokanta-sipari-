import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import MenuPage from './components/MenuPage';
import OrderConfirmation from './components/OrderConfirmation';
import AdminPanel from './components/AdminPanel';
import ZReport from './components/ZReport';
import './App.css';

const API_URL = 'http://localhost:3001/api';
const SOCKET_URL = 'http://localhost:3001';

function App() {
  const [currentPage, setCurrentPage] = useState('start'); // start, menu, confirmation, admin, zreport
  const [tableNumber, setTableNumber] = useState(null);
  const [socket, setSocket] = useState(null);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    // Socket.io bağlantısını kur
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  const handleStartOrder = () => {
    // Müşteri "Sipariş Ver" butonuna basarsa menüye git
    // Masa numarasını menü sayfasında soracağız
    setTableNumber(null);
    setCurrentPage('menu');
  };

  const handleOrderSubmit = async (items, notes) => {
    try {
      const response = await axios.post(`${API_URL}/orders`, {
        table_number: tableNumber,
        items: items,
        notes: notes
      });

      const newOrder = response.data;
      setOrderId(newOrder.id);

      // Socket.io ile admin paneline bildir
      socket.emit('new-order', newOrder);

      setCurrentPage('confirmation');
    } catch (error) {
      console.error('Sipariş gönderme hatası:', error);
      alert('Sipariş gönderilemedi. Lütfen tekrar deneyin.');
    }
  };

  const handleNewOrder = () => {
    setCurrentPage('qr-scanner');
    setTableNumber(null);
    setOrderId(null);
  };

  return (
    <div className="app">
      {currentPage === 'start' && (
        <div className="start-page">
          <div className="start-container">
            <h1>🍽️ Lokanta Sipariş Sistemi</h1>
            <p>Hoş geldiniz! Lütfen devam etmek için seçim yapınız.</p>
            
            <div className="start-buttons">
              <button
                className="start-btn customer-btn"
                onClick={handleStartOrder}
              >
                <span className="btn-icon">📱</span>
                <span className="btn-text">Müşteri - Sipariş Ver</span>
              </button>

              <button
                className="start-btn admin-btn"
                onClick={() => setCurrentPage('admin')}
              >
                <span className="btn-icon">👨‍💼</span>
                <span className="btn-text">Admin - Yönetim</span>
              </button>

              <button
                className="start-btn report-btn"
                onClick={() => setCurrentPage('zreport')}
              >
                <span className="btn-icon">📊</span>
                <span className="btn-text">Z Raporu - Gün Sonu</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {currentPage === 'menu' && (
        <MenuPage
          tableNumber={tableNumber}
          onTableNumberChange={setTableNumber}
          onOrderSubmit={handleOrderSubmit}
          socket={socket}
          onBackToStart={() => setCurrentPage('start')}
        />
      )}
      {currentPage === 'confirmation' && (
        <OrderConfirmation
          orderId={orderId}
          tableNumber={tableNumber}
          onNewOrder={() => handleStartOrder()}
          onBackToStart={() => setCurrentPage('start')}
          socket={socket}
        />
      )}
      {currentPage === 'admin' && (
        <AdminPanel onBackToStart={() => setCurrentPage('start')} />
      )}
      {currentPage === 'zreport' && (
        <ZReport onBackToStart={() => setCurrentPage('start')} />
      )}
    </div>
  );
}

export default App;
