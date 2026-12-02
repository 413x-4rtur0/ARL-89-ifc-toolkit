/* HP-23 Client Portal — extra Lucide-style glyphs.
   Extends window.HPIcons (defined in icons.jsx) with portal-specific icons. */
(function () {
  function Icon(props) {
    const { children, size = 20, stroke = 2, style, ...rest } = props;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={stroke} strokeLinecap="round"
        strokeLinejoin="round" style={{ flex: 'none', display: 'block', ...style }} {...rest}>
        {children}
      </svg>
    );
  }
  const I = (paths) => (p) => <Icon {...p}>{paths}</Icon>;

  Object.assign(window.HPIcons, {
    Grid:        I(<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></>),
    Folder:      I(<path d="M4 20a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2Z"/>),
    CreditCard:  I(<><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></>),
    Wallet:      I(<><path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z"/><path d="M17 13h.01"/></>),
    Layers:      I(<><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></>),
    MessageSquare:I(<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>),
    MessageCircle:I(<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8Z"/>),
    Bell:        I(<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></>),
    Plus:        I(<><path d="M12 5v14M5 12h14"/></>),
    ChevronLeft: I(<path d="m15 18-6-6 6-6"/>),
    ChevronDown: I(<path d="m6 9 6 6 6-6"/>),
    Smartphone:  I(<><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></>),
    Code:        I(<><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></>),
    Share2:      I(<><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></>),
    Send:        I(<><path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z"/></>),
    Paperclip:   I(<path d="M21.4 11.05 12.25 20.2a5 5 0 0 1-7.07-7.07l9.19-9.19a3 3 0 0 1 4.24 4.24l-9.2 9.19a1 1 0 0 1-1.41-1.41l8.49-8.49"/>),
    MoreHorizontal:I(<><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></>),
    CheckCircle: I(<><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></>),
    Circle:      I(<circle cx="12" cy="12" r="9"/>),
    AlertTriangle:I(<><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></>),
    TrendingUp:  I(<><path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></>),
    TrendingDown:I(<><path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/></>),
    Image:       I(<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></>),
    PenTool:     I(<><path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/></>),
    DraftingCompass:I(<><circle cx="12" cy="5" r="2"/><path d="m11 6.8-6 12.4M13 6.8l6 12.4"/><path d="M5.5 16.5h13"/></>),
    X:           I(<path d="M18 6 6 18M6 6l12 12"/>),
    Settings:    I(<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></>),
    LogOut:      I(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></>),
    Users:       I(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13A4 4 0 0 1 16 11"/></>),
    Sparkles:    I(<><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></>),
    Banknote:    I(<><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></>),
    Filter:      I(<path d="M22 3H2l8 9.5V19l4 2v-8.5L22 3Z"/>),
    Dot:         I(<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>),
    ArrowUpRight:I(<><path d="M7 17 17 7M7 7h10v10"/></>),
    Reply:       I(<><path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></>),
    Home:        I(<><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/></>),
  });
})();
