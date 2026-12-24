import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { formatRupiah } from '../../services/format';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

/**
 * Komponen visualisasi grafik Pendapatan Bulanan (Line) dan Distribusi Stok (Doughnut).
 */
export default function DashboardCharts({ revenueChart, stockChart, totalRevenue }) {
  const lineData = {
    labels: revenueChart.labels,
    datasets: [
      {
        label: 'Pendapatan (Rp)',
        data: revenueChart.data,
        borderColor: '#E4E4E7',
        borderWidth: 2,
        backgroundColor: 'rgba(212, 255, 0, 0.12)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#FFFFFF',
      },
    ],
  };

  const doughnutData = {
    labels: stockChart.labels,
    datasets: [
      {
        data: stockChart.data,
        backgroundColor: ['#D4FF00', '#10B981', '#60A5FA', '#A78BFA'],
        borderColor: '#121215',
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="row g-3 mb-4">
      <div className="col-lg-8">
        <div className="card card-admin p-4 h-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <span className="text-muted small">Revenue Over Time (6 Bulan Terakhir)</span>
              <h4 className="fw-bold text-white mb-0">{formatRupiah(totalRevenue)}</h4>
            </div>
            <span className="badge bg-success-subtle text-emerald rounded-pill px-3 py-2">LIVE API</span>
          </div>
          <div style={{ height: '240px' }}>
            <Line
              data={lineData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { color: '#71717A' } },
                  y: { grid: { color: '#1F1F24' }, ticks: { color: '#71717A' } },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="col-lg-4">
        <div className="card card-admin p-4 h-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted small">Distribusi Stok per Kategori</span>
            <span className="badge bg-secondary rounded-pill">{stockChart.labels.length} Kategori</span>
          </div>
          <div style={{ height: '220px' }} className="d-flex justify-content-center align-items-center">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: { legend: { position: 'bottom', labels: { color: '#A1A1AA', boxWidth: 12 } } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
