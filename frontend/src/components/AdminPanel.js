import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import './AdminPanel.css';

const API_URL = 'http://localhost:3001/api';
const SOCKET_URL = 'http://localhost:3001';

function AdminPanel({ onBackToStart }) {
  const [orders, setOrders] = useState([]);
  const [socket, setSocket] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, preparing, ready, paid
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [tableAccounts, setTableAccounts] = useState({}); // masa hesapları

  useEffect(() => {
    // Socket.io bağlantısını kur
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    // Admin olarak bağlan
    newSocket.emit('admin-connect');

    // Siparişleri yükle
    loadOrders();

    // Yeni sipariş bildirimi
    newSocket.on('order-notification', (data) => {
      console.log('Yeni sipariş:', data);
      playNotificationSound();
      loadOrders();
    });

    // Durum güncelleme
    newSocket.on('status-updated', (data) => {
      console.log('Durum güncellendi:', data);
      loadOrders();
    });

    return () => newSocket.close();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders`);
      setOrders(response.data);
    } catch (error) {
      console.error('Siparişler yüklenemedi:', error);
    }
  };

  const playNotificationSound = () => {
    if (!audioEnabled) return;

    // Tarayıcı ses API'sini kullan
    const utterance = new SpeechSynthesisUtterance('Yeni sipariş geldi!');
    utterance.lang = 'tr-TR';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, {
        status: newStatus
      });

      if (socket) {
        socket.emit('order-status-update', { orderId, status: newStatus });
      }

      loadOrders();
    } catch (error) {
      console.error('Durum güncelleme hatası:', error);
    }
  };

  const markTableAsPaid = async (tableNumber) => {
    try {
      await axios.post(`${API_URL}/tables/${tableNumber}/pay`, {});
      // Masanın siparişlerini paid olarak işaretle
      loadOrders();
    } catch (error) {
      console.error('Ödeme işareti hatası:', error);
    }
  };

  const printTableBill = (tableNumber, orderTotal) => {
    const printContent = `
      <html>
        <head>
          <title>Masa #${tableNumber} - Hesap</title>
          <style>
            body { font-family: Arial; text-align: center; padding: 20px; }
            .bill { border: 2px solid black; padding: 20px; max-width: 400px; margin: 0 auto; }
            h1 { margin: 0; }
            .table-num { font-size: 24px; margin: 10px 0; }
            .amount { font-size: 32px; font-weight: bold; margin: 20px 0; }
            .footer { margin-top: 30px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="bill">
            <h1>🍽️ LOKANTA</h1>
            <div class="table-num">Masa No: ${tableNumber}</div>
            <hr/>
            <div class="amount">${orderTotal.toFixed(2)} ₺</div>
            <hr/>
            <div class="footer">
              <p>Ödeme Tarihi: ${new Date().toLocaleString('tr-TR')}</p>
              <p>Teşekkür ederiz.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '', 'width=400,height=400');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const getFilteredOrders = () => {
    if (filter === 'all') return orders;
    return orders.filter(order => order.status === filter);
  };

  const filteredOrders = getFilteredOrders();

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>🍳 Lokanta Yönetim Paneli</h1>
        <div className="admin-controls">
          <button
            className={`sound-btn ${audioEnabled ? 'enabled' : 'disabled'}`}
            onClick={() => setAudioEnabled(!audioEnabled)}
            title={audioEnabled ? 'Sesi Aç' : 'Sesi Kapat'}
          >
            {audioEnabled ? '🔊' : '🔇'}
          </button>
          <button className="refresh-btn" onClick={loadOrders}>
            🔄 Yenile
          </button>
          <button className="back-btn" onClick={onBackToStart}>
            ← Geri
          </button>
        </div>
      </div>

      <div className="filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Tümü ({orders.length})
        </button>
        <button
          className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          ⏳ Bekleniyor ({orders.filter(o => o.status === 'pending').length})
        </button>
        <button
          className={`filter-btn ${filter === 'preparing' ? 'active' : ''}`}
          onClick={() => setFilter('preparing')}
        >
          👨‍🍳 Hazırlanıyor ({orders.filter(o => o.status === 'preparing').length})
        </button>
        <button
          className={`filter-btn ${filter === 'ready' ? 'active' : ''}`}
          onClick={() => setFilter('ready')}
        >
          ✅ Hazır ({orders.filter(o => o.status === 'ready').length})
        </button>
        <button
          className={`filter-btn ${filter === 'paid' ? 'active' : ''}`}
          onClick={() => setFilter('paid')}
        >
          💰 Ödendi ({orders.filter(o => o.status === 'paid').length})
        </button>
      </div>

      <div className="orders-grid">
        {filteredOrders.length === 0 ? (
          <div className="no-orders">
            <p>📭 Siparış yok</p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order.id} className={`order-card ${order.status}`}>
              <div className="order-header">
                <div className="order-number">
                  <span className="label">Masa</span>
                  <span className="number">#{order.table_number}</span>
                </div>
                <span className={`badge badge-${order.status}`}>
                  {order.status === 'pending' && '⏳ Bekleniyor'}
                  {order.status === 'preparing' && '👨‍🍳 Hazırlanıyor'}
                  {order.status === 'ready' && '✅ Hazır'}
                  {order.status === 'paid' && '💰 Ödendi'}
                </span>
              </div>

              <div className="order-items">
                <h4>Ürünler</h4>
                <ul>
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">x{item.quantity}</span>
                      <span className="item-price">{(item.price * item.quantity).toFixed(2)} ₺</span>
                    </li>
                  ))}
                </ul>
              </div>

              {order.notes && (
                <div className="order-notes">
                  <h4>Özel İstek</h4>
                  <p>{order.notes}</p>
                </div>
              )}

              <div className="order-footer">
                <span className="total">{order.total_price.toFixed(2)} ₺</span>
                <span className="time">
                  {new Date(order.created_at).toLocaleTimeString('tr-TR')}
                </span>
              </div>

              <div className="order-actions">
                {order.status === 'pending' && (
                  <button
                    className="action-btn preparing-btn"
                    onClick={() => updateOrderStatus(order.id, 'preparing')}
                  >
                    Hazırlamaya Başla
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button
                    className="action-btn ready-btn"
                    onClick={() => updateOrderStatus(order.id, 'ready')}
                  >
                    Hazır
                  </button>
                )}
                {order.status === 'ready' && (
                  <>
                    <button
                      className="action-btn print-btn"
                      onClick={() => printTableBill(order.table_number, order.total_price)}
                    >
                      🖨️ Yazdır
                    </button>
                    <button
                      className="action-btn paid-btn"
                      onClick={() => updateOrderStatus(order.id, 'paid')}
                    >
                      💰 Ödendi
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
