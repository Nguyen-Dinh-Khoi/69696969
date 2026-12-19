/* =========================================================
 * PROGRESS TRACKER & LINE CHART
 * ========================================================= */

/* ===== Tạo icon SVG cho tooltip khi lia chuột vào các ngày trên biểu đồ ===== */
function createChartTooltipIcon(pathsMarkup, strokeColor) {
  const img = new Image(20, 20);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${pathsMarkup}</svg>`;
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  return img;
}

const CHART_TOOLTIP_ICONS = [
  // 0: Nutrition (giống IconNutrition)
  createChartTooltipIcon(
    '<path d="M6 3v5a2 2 0 0 0 4 0V3"/><path d="M8 3v5"/><path d="M8 10v11"/><path d="M16 3v18"/><path d="M16 3c2.2 0 3 2.2 3 5.5S18.2 14 16 14"/>',
    '#ff6b00'
  ),
  // 1: Training (giống IconTraining)
  createChartTooltipIcon(
    '<path d="M6 7v10"/><path d="M18 7v10"/><path d="M3 9v6"/><path d="M21 9v6"/><path d="M6 12h12"/>',
    '#38bdf8'
  ),
  // 2: Overall (logo quả bóng đá cùng phong cách)
  createChartTooltipIcon(
    '<circle cx="12" cy="12" r="9"/><polygon points="12 7 16.5 10.3 14.8 15.5 9.2 15.5 7.5 10.3"/><path d="M12 7V3"/><path d="M16.5 10.3l4-1.5"/><path d="M14.8 15.5l2.5 3.6"/><path d="M9.2 15.5l-2.5 3.6"/><path d="M7.5 10.3l-4-1.5"/>',
    '#ffffff'
  ),
];

/* ===== Line Chart (Chart.js) ===== */
function ProgressLineChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window.Chart === 'undefined') return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    if (window.Chart.Tooltip && !window.Chart.Tooltip.positioners.below) {
      window.Chart.Tooltip.positioners.below = function (elements, eventPosition) {
        if (!elements || elements.length === 0) return false;
        const lowestY = Math.max(...elements.map((item) => item.element.y));
        return {
          x: elements[0].element.x,
          y: lowestY + 12,
        };
      };
    }

    const labels = data.map((d) => d.day);
    const nutritionData = data.map((d) => d.nutrition);
    const trainingData = data.map((d) => d.training);
    const totalData = data.map((d) => Math.round((d.nutrition + d.training) / 2));

    let animProgress = 0;
    let rafId = null;
    const duration = 1100;
    const startTime = performance.now();

    const smoothRevealPlugin = {
      id: 'smoothLineReveal',
      beforeDatasetsDraw(chart) {
        if (animProgress >= 1) return;
        const { ctx, chartArea } = chart;
        if (!chartArea) return;
        ctx.save();
        ctx.beginPath();
        const width = (chartArea.right - chartArea.left) * animProgress;
        ctx.rect(
          chartArea.left - 8,
          chartArea.top - 10,
          width + 16,
          chartArea.bottom - chartArea.top + 20
        );
        ctx.clip();
      },
      afterDatasetsDraw(chart) {
        if (animProgress >= 1) return;
        chart.ctx.restore();
      },
    };

    chartRef.current = new window.Chart(canvas, {
      type: 'line',
      plugins: [smoothRevealPlugin],
      data: {
        labels,
        datasets: [
          { label: 'Nutrition Plan', data: nutritionData, borderColor: '#ff6b00', backgroundColor: '#ff6b00', borderWidth: 3, tension: 0.25 },
          { label: 'Training Plan', data: trainingData, borderColor: '#38bdf8', backgroundColor: '#38bdf8', borderWidth: 3, tension: 0.25 },
          { label: 'Overall Completion', data: totalData, borderColor: '#ffffff', backgroundColor: '#ffffff', borderWidth: 3, tension: 0.25 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        animation: false,
        transitions: {
          active: {
            animation: { duration: 150 },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            position: 'below',
            yAlign: 'top',
            usePointStyle: true,
            backgroundColor: 'rgba(18, 18, 22, 0.96)',
            borderColor: 'rgba(255, 107, 0, 0.4)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: { top: 14, bottom: 14, left: 16, right: 18 },
            titleFont: { size: 14, weight: '700', family: "'Be Vietnam Pro', sans-serif" },
            titleMarginBottom: 10,
            bodyFont: { size: 13, weight: '500', family: "'Be Vietnam Pro', sans-serif" },
            bodySpacing: 10,
            boxWidth: 20,
            boxHeight: 20,
            boxPadding: 10,
            callbacks: {
              labelPointStyle(ctx) {
                return {
                  pointStyle: CHART_TOOLTIP_ICONS[ctx.datasetIndex] || 'circle',
                  rotation: 0,
                };
              },
            },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { color: '#71717a', callback: (v) => `${v}%` },
            grid: { color: '#27272f' },
          },
          x: {
            ticks: { color: '#a1a1aa' },
            grid: { display: false },
          },
        },
      },
    });

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic giúp đường vẽ mượt từ nhanh đến chậm dần khi tới điểm cuối
      animProgress = 1 - Math.pow(1 - t, 3);
      if (chartRef.current) {
        chartRef.current.draw();
      }
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data]);

  return h(
    'div',
    { className: 'chart-wrapper', style: { height: '320px' } },
    h('canvas', { ref: canvasRef })
  );
}

/* ===== Tracker View ===== */
function TrackerView({ position = 'Forward' } = {}) {
  const [data, setData] = useState(INITIAL_PROGRESS_DATA);
  const [newDay, setNewDay] = useState('Day 8');
  const [newNutrition, setNewNutrition] = useState('90');
  const [newTraining, setNewTraining] = useState('88');

  const averages = useMemo(() => {
    if (data.length === 0) return { nutrition: 0, training: 0, total: 0 };
    const sumN = data.reduce((acc, d) => acc + d.nutrition, 0);
    const sumT = data.reduce((acc, d) => acc + d.training, 0);
    const avgN = Math.round(sumN / data.length);
    const avgT = Math.round(sumT / data.length);
    return {
      nutrition: avgN,
      training: avgT,
      total: Math.round((avgN + avgT) / 2),
    };
  }, [data]);

  const clampPercent = (val) => {
    const num = Number(val);
    if (Number.isNaN(num)) return 0;
    return Math.max(0, Math.min(100, Math.round(num)));
  };

  const handleUpdateRow = (id, field, value) => {
    const clamped = clampPercent(value);
    setData((prev) =>
      prev.map((row) => (row.id === id && !row.locked ? { ...row, [field]: clamped } : row))
    );
  };

  const handleAddDay = (e) => {
    e.preventDefault();
    const label = newDay.trim() || `Day ${data.length + 1}`;
    const nextId = data.length > 0 ? Math.max(...data.map((d) => d.id)) + 1 : 1;
    setData((prev) => [
      ...prev.map((row) => ({ ...row, locked: true })),
      {
        id: nextId,
        day: label,
        nutrition: clampPercent(newNutrition),
        training: clampPercent(newTraining),
        locked: false,
      },
    ]);
    setNewDay(`Day ${data.length + 2}`);
  };

  const handleDeleteRow = (id) => {
    if (data.length <= 1) return;
    setData((prev) => prev.filter((row) => row.id !== id || row.locked));
  };

  const handleReset = () => {
    setData(INITIAL_PROGRESS_DATA);
    setNewDay('Day 8');
  };

  return h(
    'section',
    { className: 'tracker-view' },
    h(
      'div',
      { className: 'tracker-header' },
      h(
        'div',
        null,
        h('h2', null, 'Progress Tracker'),
        h('p', null, POSITIONS[position] || POSITIONS['Forward'])
      ),
      h(
        'div',
        { className: 'position-badge', title: 'Playing position is fixed from your profile' },
        h('span', { className: 'position-badge-label' }, 'Position:'),
        h('span', { className: 'position-badge-value' }, position)
      )
    ),
    // Summary stat cards
    h(
      'div',
      { className: 'stats-grid' },
      h(
        'div',
        { className: 'stat-card' },
        h('div', { className: 'stat-label' }, h(IconNutrition, { size: 16, className: 'icon-nutrition-color' }), 'Avg. Nutrition'),
        h('div', { className: 'stat-value' }, `${averages.nutrition}%`),
        h('div', { className: 'stat-note' }, 'Diet adherence progress')
      ),
      h(
        'div',
        { className: 'stat-card' },
        h('div', { className: 'stat-label' }, h(IconTraining, { size: 16, className: 'icon-training-color' }), 'Avg. Training'),
        h('div', { className: 'stat-value' }, `${averages.training}%`),
        h('div', { className: 'stat-note' }, 'Workout plan progress')
      ),
      h(
        'div',
        { className: 'stat-card' },
        h('div', { className: 'stat-label' }, h(IconFootball, { size: 16, className: 'icon-total-color' }), 'Overall Completion'),
        h('div', { className: 'stat-value' }, `${averages.total}%`),
        h('div', { className: 'stat-note' }, 'White line combining both metrics')
      )
    ),
    // Line chart card
    h(
      'div',
      { className: 'chart-card' },
      h(
        'div',
        { className: 'chart-top' },
        h('h3', null, 'Progress Line Chart (%)'),
        h(
          'div',
          { className: 'chart-legend' },
          h('div', { className: 'legend-item' }, h(IconNutrition, { size: 16, className: 'icon-nutrition-color' }), 'Nutrition Plan'),
          h('div', { className: 'legend-item' }, h(IconTraining, { size: 16, className: 'icon-training-color' }), 'Training Plan'),
          h('div', { className: 'legend-item' }, h(IconFootball, { size: 16, className: 'icon-total-color' }), 'Overall Completion')
        )
      ),
      h(ProgressLineChart, { data })
    ),
    // Interactive data table & form
    h(
      'div',
      { className: 'controls-card' },
      h(
        'div',
        { className: 'controls-header' },
        h('div', null, h('h3', null, 'Log & Test Tracking Data'), h('span', null, 'Past days are locked. Add a new day or edit today’s entry to update the chart.')),
        h(
          'button',
          { type: 'button', className: 'btn-secondary', onClick: handleReset },
          'Reset Sample Data'
        )
      ),
      h(
        'form',
        { className: 'add-day-form', onSubmit: handleAddDay },
        h(
          'div',
          { className: 'form-field' },
          h('label', { htmlFor: 'new-day' }, 'Day Label'),
          h('input', {
            id: 'new-day',
            type: 'text',
            value: newDay,
            onChange: (e) => setNewDay(e.target.value),
          })
        ),
        h(
          'div',
          { className: 'form-field' },
          h('label', { htmlFor: 'new-nutrition' }, 'Nutrition (%)'),
          h('input', {
            id: 'new-nutrition',
            type: 'number',
            min: 0,
            max: 100,
            value: newNutrition,
            onChange: (e) => setNewNutrition(e.target.value),
          })
        ),
        h(
          'div',
          { className: 'form-field' },
          h('label', { htmlFor: 'new-training' }, 'Training (%)'),
          h('input', {
            id: 'new-training',
            type: 'number',
            min: 0,
            max: 100,
            value: newTraining,
            onChange: (e) => setNewTraining(e.target.value),
          })
        ),
        h('button', { type: 'submit', className: 'btn-primary' }, '+ Add to Chart')
      ),
      h(
        'div',
        { className: 'data-table-wrap' },
        h(
          'table',
          { className: 'data-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', null, 'Day'),
              h('th', null, 'Nutrition (%)'),
              h('th', null, 'Training (%)'),
              h('th', null, 'Overall'),
              h('th', null, '')
            )
          ),
          h(
            'tbody',
            null,
            data.map((row) => {
              const total = Math.round((row.nutrition + row.training) / 2);
              return h(
                'tr',
                { key: row.id },
                h('td', null, row.day),
                h(
                  'td',
                  null,
                  row.locked
                    ? h('span', { className: 'locked-value' }, `${row.nutrition}%`)
                    : h('input', {
                        className: 'table-input',
                        type: 'number',
                        min: 0,
                        max: 100,
                        value: row.nutrition,
                        onChange: (e) => handleUpdateRow(row.id, 'nutrition', e.target.value),
                      })
                ),
                h(
                  'td',
                  null,
                  row.locked
                    ? h('span', { className: 'locked-value' }, `${row.training}%`)
                    : h('input', {
                        className: 'table-input',
                        type: 'number',
                        min: 0,
                        max: 100,
                        value: row.training,
                        onChange: (e) => handleUpdateRow(row.id, 'training', e.target.value),
                      })
                ),
                h('td', { style: { fontWeight: 600, color: '#ffffff' } }, `${total}%`),
                h(
                  'td',
                  null,
                  row.locked
                    ? h('span', { className: 'locked-badge' }, 'Locked')
                    : data.length > 1 &&
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'btn-delete',
                            onClick: () => handleDeleteRow(row.id),
                          },
                          'Delete'
                        )
                )
              );
            })
          )
        )
      )
    )
  );
}
