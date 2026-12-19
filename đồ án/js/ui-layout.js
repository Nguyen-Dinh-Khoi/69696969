/* =========================================================
 * SHARED UI LAYOUT COMPONENTS
 * (Sidebar, Home View, User ID Card Modal, Blank View)
 * ========================================================= */

/* ===== Sidebar ===== */
function Sidebar({ activePage, setActivePage, progressOpen, setProgressOpen, user, onOpenIdCard }) {
  const isProgressChildActive = activePage === 'nutrition' || activePage === 'training';

  return h(
    'aside',
    { className: 'sidebar' },
    h(
      'button',
      {
        type: 'button',
        className: 'user-profile-trigger',
        onClick: onOpenIdCard,
        title: user ? 'View User ID Card' : 'Sign in to account',
      },
      h(
        'div',
        { className: 'avatar-circle' },
        user ? getInitials(user.name) : h(IconUser, { size: 22 })
      ),
      h(
        'div',
        { className: 'user-trigger-info' },
        h('span', { className: 'user-trigger-name' }, user ? user.name : 'Sign In'),
        h('span', { className: 'user-trigger-sub' }, user ? user.idCode : 'Click to open User ID Card')
      )
    ),
    h(
      'nav',
      { 'aria-label': 'Main navigation' },
      h(
        'ul',
        { className: 'nav-list' },
        // 1. Home
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${activePage === 'home' ? 'active' : ''}`,
              onClick: () => setActivePage('home'),
            },
            h('span', { className: 'nav-item-left' }, h(IconHome), h('span', null, 'Home'))
          )
        ),
        // 2. Tracker
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${activePage === 'tracker' ? 'active' : ''}`,
              onClick: () => setActivePage('tracker'),
            },
            h('span', { className: 'nav-item-left' }, h(IconChart), h('span', null, 'Tracker'))
          )
        ),
        // 3. Progress + 2 sub-items below
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${isProgressChildActive ? 'active' : ''}`,
              onClick: () => setProgressOpen((prev) => !prev),
              'aria-expanded': progressOpen,
            },
            h('span', { className: 'nav-item-left' }, h(IconProgress), h('span', null, 'Progress')),
            h(IconChevron, { open: progressOpen })
          ),
          progressOpen &&
            h(
              'ul',
              { className: 'nav-sublist' },
              h(
                'li',
                null,
                h(
                  'button',
                  {
                    type: 'button',
                    className: `nav-item-btn ${activePage === 'nutrition' ? 'active' : ''}`,
                    onClick: () => setActivePage('nutrition'),
                  },
                  h('span', { className: 'nav-item-left' }, h(IconNutrition), h('span', null, 'Nutrition'))
                )
              ),
              h(
                'li',
                null,
                h(
                  'button',
                  {
                    type: 'button',
                    className: `nav-item-btn ${activePage === 'training' ? 'active' : ''}`,
                    onClick: () => setActivePage('training'),
                  },
                  h('span', { className: 'nav-item-left' }, h(IconTraining), h('span', null, 'Training'))
                )
              )
            )
        )
      )
    ),
    h(
      'div',
      { className: 'sidebar-footer' },
      h('strong', null, 'Pitch Goal'),
      'Build an ideal physique tailored to your playing position through nutrition & training.'
    )
  );
}

/* ===== Home View ===== */
function HomeView({ onGoTracker, user, showIdCard }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const calendarCells = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    calendarCells.push(d);
  }

  return h(
    'section',
    { className: 'home-view' },
    h(
      'div',
      { className: 'home-top-widgets' },
      h(
        'div',
        { className: 'calendar-square' },
        h(
          'div',
          { className: 'calendar-header' },
          h('span', null, monthLabel)
        ),
        h(
          'div',
          { className: 'calendar-grid' },
          weekdays.map((dayName) =>
            h('div', { key: dayName, className: 'calendar-weekday' }, dayName)
          ),
          calendarCells.map((dayNum, idx) =>
            h(
              'div',
              {
                key: idx,
                className: `calendar-day${dayNum === todayDate ? ' today' : ''}`,
              },
              dayNum || ''
            )
          )
        )
      ),
      h(
        'div',
        { className: 'home-gray-rects' },
        h('div', { className: 'gray-rect-card' }),
        h('div', { className: 'gray-rect-card' })
      )
    ),
    h(
      'div',
      { className: 'home-welcome-section' },
      h(
        'h2',
        {
          key: user && !showIdCard ? `welcome-${user.idCode}` : 'guest',
          className: user && !showIdCard ? 'welcome-title welcome-login-anim' : 'welcome-title',
        },
        'Welcome'
      ),
      h(
        'p',
        { className: 'welcome-subtitle' },
        'Welcome to your football fitness journey. Track your nutrition plan and strength training closely to reach peak performance for your position on the pitch.'
      ),
      h(
        'div',
        { className: 'home-quick-actions' },
        h(
          'button',
          { type: 'button', className: 'btn-primary', onClick: onGoTracker },
          'Open Tracker'
        )
      )
    )
  );
}

/* ===== User ID Card & Login Modal ===== */
function UserIdCardModal({ user, onClose, onLogin, onLogout }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please enter your name, email, and password.');
      return;
    }
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    onLogin({
      name: name.trim(),
      email: email.trim(),
      idCode: `#PF-${randomNum}`,
      joinedAt: new Date().toLocaleDateString('en-US'),
    });
  };

  return h(
    'div',
    {
      className: 'id-card-backdrop',
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
    },
    h(
      'div',
      { className: 'id-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'User ID Card' },
      h(
        'div',
        { className: 'id-card-banner' },
        h('span', { className: 'id-card-tag' }, user ? 'User ID Card' : 'Sign In'),
        h('button', { type: 'button', className: 'id-card-close', onClick: onClose, 'aria-label': 'Close' }, '×')
      ),
      h(
        'div',
        { className: 'id-card-body' },
        h(
          'div',
          { className: 'id-card-avatar-wrap' },
          h(
            'div',
            { className: 'id-card-avatar-circle' },
            user ? getInitials(user.name) : h(IconUser, { size: 34 })
          ),
          h('span', { className: 'id-card-code' }, user ? user.idCode : 'NOT SIGNED IN')
        ),
        user
          ? h(
              React.Fragment,
              null,
              h('div', { className: 'id-card-name' }, user.name),
              h('div', { className: 'id-card-email' }, user.email),
              h(
                'div',
                { className: 'id-card-details' },
                h(
                  'div',
                  { className: 'id-detail-box' },
                  h('div', { className: 'id-detail-label' }, 'Status'),
                  h('div', { className: 'id-detail-value' }, 'Active')
                ),
                h(
                  'div',
                  { className: 'id-detail-box' },
                  h('div', { className: 'id-detail-label' }, 'Joined'),
                  h('div', { className: 'id-detail-value' }, user.joinedAt)
                )
              ),
              h(
                'div',
                { className: 'id-card-actions' },
                h('button', { type: 'button', className: 'btn-secondary', onClick: onLogout }, 'Sign Out'),
                h('button', { type: 'button', className: 'btn-primary', onClick: onClose }, 'Done')
              )
            )
          : h(
              'form',
              { className: 'auth-form', onSubmit: handleSubmit },
              h(
                'div',
                { className: 'auth-field' },
                h('label', { htmlFor: 'auth-name' }, 'Full Name'),
                h('input', {
                  id: 'auth-name',
                  type: 'text',
                  placeholder: 'e.g. Alex Morgan',
                  value: name,
                  onChange: (e) => {
                    setName(e.target.value);
                    setError('');
                  },
                })
              ),
              h(
                'div',
                { className: 'auth-field' },
                h('label', { htmlFor: 'auth-email' }, 'Email / Username'),
                h('input', {
                  id: 'auth-email',
                  type: 'text',
                  placeholder: 'example@gmail.com',
                  value: email,
                  onChange: (e) => {
                    setEmail(e.target.value);
                    setError('');
                  },
                })
              ),
              h(
                'div',
                { className: 'auth-field' },
                h('label', { htmlFor: 'auth-password' }, 'Password'),
                h('input', {
                  id: 'auth-password',
                  type: 'password',
                  placeholder: 'Enter password',
                  value: password,
                  onChange: (e) => {
                    setPassword(e.target.value);
                    setError('');
                  },
                })
              ),
              error && h('div', { className: 'auth-error' }, error),
              h(
                'div',
                { className: 'id-card-actions' },
                h('button', { type: 'button', className: 'btn-secondary', onClick: onClose }, 'Cancel'),
                h('button', { type: 'submit', className: 'btn-primary' }, 'Sign In')
              )
            )
      )
    )
  );
}

/* ===== Blank View (Nutrition & Training placeholders) ===== */
function BlankView() {
  return h('section', { className: 'blank-view', 'aria-label': 'Blank page' });
}
