/* =========================================================
 * FILE ĐIỀU PHỐI CHÍNH CỦA ỨNG DỤNG
 * (Quản lý trang đang mở, trạng thái đăng nhập và ghép các phần lại)
 * ========================================================= */

function App() {
  const [activePage, setActivePage] = useState('home');
  const [progressOpen, setProgressOpen] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pitchfit_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (newUser) => {
    setUser(newUser);
    try {
      window.localStorage.setItem('pitchfit_user', JSON.stringify(newUser));
    } catch {
      // Bỏ qua lỗi lưu trình duyệt nếu có
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      window.localStorage.removeItem('pitchfit_user');
    } catch {
      // Bỏ qua lỗi lưu trình duyệt nếu có
    }
  };

  return h(
    'div',
    { className: 'app-layout' },
    h(Sidebar, {
      activePage,
      setActivePage,
      progressOpen,
      setProgressOpen,
      user,
      onOpenIdCard: () => setShowIdCard(true),
    }),
    h(
      'main',
      { className: 'main-content' },
      activePage === 'home' && h(HomeView, { onGoTracker: () => setActivePage('tracker'), user, showIdCard }),
      activePage === 'tracker' && h(TrackerView),
      activePage === 'nutrition' && h(BlankView),
      activePage === 'training' && h(BlankView)
    ),
    showIdCard &&
      h(UserIdCardModal, {
        user,
        onClose: () => setShowIdCard(false),
        onLogin: handleLogin,
        onLogout: handleLogout,
      })
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(h(App));
