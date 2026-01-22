import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ZReport.css';

const API_URL = 'http://localhost:3001/api';

function ZReport({ onBackToStart }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadOrders();
  }, [reportDate]);

  const loadOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders`);
      console.log('Tüm Siparişler:', response.data);
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Siparişler yüklenemedi:', error);
      setLoading(false);
    }
  };

  const getTodayOrders = () => {
    return orders.filter(order => {
      // Backend'den gelen tarih formatını kontrol et ve karşılaştır
      // Format olabilir: "2026-01-19T02:54:43.184Z" veya "2026-01-19 02:54:43"
      let orderDateStr = order.created_at;
      if (orderDateStr.includes('T')) {
        orderDateStr = orderDateStr.split('T')[0]; // ISO format
      } else if (orderDateStr.includes(' ')) {
        orderDateStr = orderDateStr.split(' ')[0]; // Database format
      }
      return orderDateStr === reportDate;
    });
  };

  const getPaidOrders = () => {
    return getTodayOrders().filter(o => o.status === 'paid');
  };

  const getTotalRevenue = () => {
    return getPaidOrders().reduce((sum, order) => sum + order.total_price, 0);
  };

  const getTotalOrders = () => {
    return getTodayOrders().length;
  };

  const getPendingRevenue = () => {
    return getTodayOrders()
      .filter(o => o.status !== 'paid')
      .reduce((sum, order) => sum + order.total_price, 0);
  };

  const printReport = () => {
    const paidOrders = getPaidOrders();
    const totalRevenue = getTotalRevenue();
    const totalOrders = getTotalOrders();
    const pendingRevenue = getPendingRevenue();

    const printContent = `
      <html>
        <head>
          <title>Z Raporu - ${reportDate}</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            .report { max-width: 600px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 30px; }
            h1 { margin: 0; font-size: 24px; }
            .date { color: #666; margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background: #667eea; color: white; font-weight: bold; }
            .summary { margin: 30px 0; padding: 20px; background: #f5f5f5; border-radius: 8px; }
            .summary-item { display: flex; justify-content: space-between; margin: 10px 0; font-size: 16px; }
            .summary-item.total { font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="report">
            <div class="header">
              <h1>🍳 LOKANTA Z RAPORU</h1>
              <div class="date">Tarih: ${new Date(reportDate).toLocaleDateString('tr-TR')}</div>
            </div>

            <div class="summary">
              <div class="summary-item">
                <span>Toplam Sipariş Sayısı:</span>
                <span>${totalOrders}</span>
              </div>
              <div class="summary-item">
                <span>Ödenen Siparişler:</span>
                <span>${paidOrders.length}</span>
              </div>
              <div class="summary-item">
                <span>Ödenmemiş Siparişler:</span>
                <span>${totalOrders - paidOrders.length}</span>
              </div>
              <div class="summary-item total">
                <span>Toplam Gelir (Ödenen):</span>
                <span>${totalRevenue.toFixed(2)} ₺</span>
              </div>
              <div class="summary-item">
                <span>Ödenmemiş Tutar:</span>
                <span>${pendingRevenue.toFixed(2)} ₺</span>
              </div>
            </div>

            <h2>Ödenen Siparişler Detayı</h2>
            <table>
              <thead>
                <tr>
                  <th>Masa No</th>
                  <th>Saat</th>
                  <th>Tutar</th>
                </tr>
              </thead>
              <tbody>
                ${paidOrders.map(order => `
                  <tr>
                    <td>#${order.table_number}</td>
                    <td>${new Date(order.created_at).toLocaleTimeString('tr-TR')}</td>
                    <td>${order.total_price.toFixed(2)} ₺</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="footer">
              <p>Yazdırılma Tarihi: ${new Date().toLocaleString('tr-TR')}</p>
              <p>Bu rapor resmi bir belgedir.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return <div className="loading">Yükleniyor...</div>;
  }

  const todayOrders = getTodayOrders();
  const paidOrders = getPaidOrders();
  const totalRevenue = getTotalRevenue();
  const pendingRevenue = getPendingRevenue();

  return (
    <div className="zreport">
      <div className="zreport-container">
        <div className="zreport-header">
          <h1>📊 Gün Sonu Z Raporu</h1>
          <button className="back-btn" onClick={onBackToStart}>
            ← Geri
          </button>
        </div>

        <div className="date-picker">
          <label>Tarih Seçiniz:</label>
          <input
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
          />
        </div>

        <div className="summary-cards">
          <div className="summary-card">
            <div className="card-icon">📋</div>
            <div className="card-title">Toplam Sipariş</div>
            <div className="card-value">{todayOrders.length}</div>
          </div>

          <div className="summary-card">
            <div className="card-icon">💰</div>
            <div className="card-title">Ödenen Siparişler</div>
            <div className="card-value">{paidOrders.length}</div>
          </div>

          <div className="summary-card">
            <div className="card-icon">⏳</div>
            <div className="card-title">Beklenen Siparişler</div>
            <div className="card-value">{todayOrders.length - paidOrders.length}</div>
          </div>

          <div className="summary-card highlight">
            <div className="card-icon">💵</div>
            <div className="card-title">Toplam Gelir</div>
            <div className="card-value">{totalRevenue.toFixed(2)} ₺</div>
          </div>

          <div className="summary-card">
            <div className="card-icon">🔴</div>
            <div className="card-title">Ödenmemiş Tutar</div>
            <div className="card-value">{pendingRevenue.toFixed(2)} ₺</div>
          </div>
        </div>

        <div className="report-details">
          <h2>Ödenen Siparişler Detayı</h2>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Masa No</th>
                <th>Saat</th>
                <th>Ürünler</th>
                <th>Tutar</th>
              </tr>
            </thead>
            <tbody>
              {paidOrders.map(order => (
                <tr key={order.id}>
                  <td className="table-num">#{order.table_number}</td>
                  <td>{new Date(order.created_at).toLocaleTimeString('tr-TR')}</td>
                  <td className="items">
                    {order.items.map((item, idx) => (
                      <div key={idx}>
                        {item.name} x{item.quantity}
                      </div>
                    ))}
                  </td>
                  <td className="amount">{order.total_price.toFixed(2)} ₺</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="report-summary">
          <div className="summary-row">
            <span>Toplam Sipariş Sayısı:</span>
            <strong>{todayOrders.length}</strong>
          </div>
          <div className="summary-row">
            <span>Ödenen Siparişler:</span>
            <strong>{paidOrders.length}</strong>
          </div>
          <div className="summary-row">
            <span>Ödenmemiş Siparişler:</span>
            <strong>{todayOrders.length - paidOrders.length}</strong>
          </div>
          <div className="summary-row">
            <span>Ödenmemiş Tutar:</span>
            <strong>{pendingRevenue.toFixed(2)} ₺</strong>
          </div>
          <div className="summary-row total">
            <span>TOPLAM GELİR:</span>
            <strong>{totalRevenue.toFixed(2)} ₺</strong>
          </div>
        </div>

        <div className="report-actions">
          <button className="print-btn" onClick={printReport}>
            🖨️ Yazdır
          </button>
          <button className="refresh-btn" onClick={loadOrders}>
            🔄 Yenile
          </button>
        </div>
      </div>
    </div>
  );
}

export default ZReport;
