import React, { useEffect } from 'react';
import './OrderConfirmation.css';

function OrderConfirmation({ orderId, tableNumber, onNewOrder, socket }) {
  const [orderStatus, setOrderStatus] = React.useState('pending');

  useEffect(() => {
    if (socket) {
      // Sipariş durumu güncellemelerini dinle
      const handleStatusUpdate = (data) => {
        if (data.orderId === orderId) {
          setOrderStatus(data.status);
        }
      };

      socket.on('status-updated', handleStatusUpdate);
      socket.on('order-preparing', handleStatusUpdate);
      socket.on('order-ready', handleStatusUpdate);
      socket.on('order-completed', handleStatusUpdate);

      return () => {
        socket.off('status-updated', handleStatusUpdate);
        socket.off('order-preparing', handleStatusUpdate);
        socket.off('order-ready', handleStatusUpdate);
        socket.off('order-completed', handleStatusUpdate);
      };
    }
  }, [socket, orderId]);

  const getStatusMessage = () => {
    switch (orderStatus) {
      case 'pending':
        return '⏳ Siparişiniz alındı! Hazırlanmaya başlandı...';
      case 'preparing':
        return '👨‍🍳 Siparişiniz hazırlanıyor...';
      case 'ready':
        return '✅ Siparişiniz hazır! Çağrılıyor...';
      case 'completed':
        return '🎉 Siparişiniz tamamlandı!';
      default:
        return '⏳ Siparişiniz işleniyor...';
    }
  };

  const getStatusColor = () => {
    switch (orderStatus) {
      case 'pending':
        return 'status-pending';
      case 'preparing':
        return 'status-preparing';
      case 'ready':
        return 'status-ready';
      case 'completed':
        return 'status-completed';
      default:
        return 'status-pending';
    }
  };

  return (
    <div className="confirmation-page">
      <div className="confirmation-container">
        <div className={`status-indicator ${getStatusColor()}`}>
          <div className="status-icon">
            {orderStatus === 'pending' && '⏳'}
            {orderStatus === 'preparing' && '👨‍🍳'}
            {orderStatus === 'ready' && '✅'}
            {orderStatus === 'completed' && '🎉'}
          </div>
        </div>

        <h1>Siparişiniz Alındı!</h1>

        <div className="order-info">
          <div className="info-item">
            <span className="label">Sipariş No:</span>
            <span className="value">{orderId.substring(0, 8).toUpperCase()}</span>
          </div>
          <div className="info-item">
            <span className="label">Masa No:</span>
            <span className="value">#{tableNumber}</span>
          </div>
        </div>

        <div className="status-message">
          <p>{getStatusMessage()}</p>
        </div>

        <div className="progress-bar">
          <div className={`progress-segment ${['pending', 'preparing', 'ready', 'completed'].includes(orderStatus) ? 'active' : ''}`}></div>
          <div className={`progress-segment ${['preparing', 'ready', 'completed'].includes(orderStatus) ? 'active' : ''}`}></div>
          <div className={`progress-segment ${['ready', 'completed'].includes(orderStatus) ? 'active' : ''}`}></div>
          <div className={`progress-segment ${orderStatus === 'completed' ? 'active' : ''}`}></div>
        </div>

        <div className="status-labels">
          <span>Alındı</span>
          <span>Hazırlanıyor</span>
          <span>Hazır</span>
          <span>Tamamlandı</span>
        </div>

        <div className="tips">
          <p>💡 Siparişinizin durumunu bu ekrandan takip edebilirsiniz.</p>
          <p>🔔 Siparişiniz hazır olduğunda duyuru yapılacaktır.</p>
        </div>

        <button className="new-order-btn" onClick={onNewOrder}>
          ➕ YENİ SİPARİŞ VER
        </button>
      </div>
    </div>
  );
}

export default OrderConfirmation;
