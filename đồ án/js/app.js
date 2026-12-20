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

    const [profile, setProfile] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pitchfit_profile');
      return saved
        ? JSON.parse(saved)
        : {
            height: '',
            weight: '',
            gender: 'Male',
            age: '',
            goal: 'Speed',
            level: 'Amateur',
            sessionsPerWeek: '3',
          };
    } catch {
      return {
        height: '',
        weight: '',
        gender: 'Male',
        age: '',
        goal: 'Speed',
        level: 'Amateur',
        sessionsPerWeek: '3',
      };
    }
  });


  const handleSaveProfile = (updatedProfile) => {
    setProfile(updatedProfile);
    try {
      window.localStorage.setItem('pitchfit_profile', JSON.stringify(updatedProfile));
    } catch {
      // Bỏ qua lỗi lưu trình duyệt nếu có
    }
  };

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
      activePage === 'home' &&
        h(HomeView, {
          onGoTracker: () => setActivePage('tracker'),
          user,
          showIdCard,
          profile,
          onSaveProfile: handleSaveProfile,
        }),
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
