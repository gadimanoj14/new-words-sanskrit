// ══════════════════════════════════════════════
// app.js — Main App with routing
// ══════════════════════════════════════════════

function App() {
  const [route, setRoute] = useState({ page: "home", params: {} });

  const navigate = (page, wordId) => {
    setRoute({ page, params: { wordId } });
    window.scrollTo(0, 0);
  };

  return (
    <AuthProvider>
      <ToastProvider>
        <div style={{
          fontFamily: "'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif",
          color: C.text, maxWidth: 600, margin: "0 auto", background: C.bg,
          minHeight: "100vh", boxShadow: "0 0 40px rgba(0,0,0,0.08)",
        }}>
          {route.page === "home" && <HomePage onNavigate={navigate} />}
          {route.page === "detail" && <WordDetailPage wordId={route.params.wordId} onNavigate={navigate} />}
          {route.page === "register" && <RegisterPage onNavigate={navigate} />}
          {route.page === "login" && <LoginPage onNavigate={navigate} />}
          {route.page === "dashboard" && <DashboardPage onNavigate={navigate} />}
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App));
document.getElementById("loading-screen").style.display = "none";
