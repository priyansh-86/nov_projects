import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Users, Scissors, ClipboardList, Plus, Trash2, FileText, TrendingDown,
  Edit2, Check, X, PlusCircle, CalendarDays, Settings, Download, Upload,
  Save, Printer, Cloud, LogIn, LogOut, ChevronDown, ChevronUp, BarChart3,
  LayoutDashboard, Search, FileSpreadsheet, Award, IndianRupee, Layers,
  Eye, EyeOff, Wallet, Receipt, AlertTriangle, CalendarCheck, MessageCircle
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// --- HELPERS ---
const toTitleCase = (str = '') =>
  str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

const formatMonthLabel = (ym) => {
  if (!ym || !ym.includes('-')) return ym || '';
  const [year, month] = ym.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
};

const safeParse = (key, fallback = []) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

// --- UI COMPONENTS ---
const GlassCard = ({ children, className = '' }) => (
  <div className={`bg-slate-900/50 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl p-5 md:p-6 ${className}`}>
    {children}
  </div>
);

const GlassInput = React.forwardRef(({ className = '', ...props }, ref) => (
  <input
    ref={ref}
    autoComplete="off"
    {...props}
    className={`w-full bg-black/35 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/60 focus:border-blue-400/50 transition-all select-text ${className}`}
  />
));

const GlassSelect = React.forwardRef(({ children, className = '', ...props }, ref) => (
  <select
    ref={ref}
    {...props}
    className={`w-full bg-black/35 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60 [&>option]:bg-slate-900 select-text ${className}`}
  >
    {children}
  </select>
));

const SearchableDropdown = React.forwardRef(
  ({ options, value, onChange, placeholder, onSelectionComplete, className = '' }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const wrapperRef = useRef(null);
    const listRef = useRef(null);

    useEffect(() => {
      const selectedOption = options.find((opt) => String(opt.id) === String(value));
      setSearchTerm(selectedOption ? selectedOption.name : '');
    }, [value, options]);

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
          setIsOpen(false);
          const selectedOption = options.find((opt) => String(opt.id) === String(value));
          setSearchTerm(selectedOption ? selectedOption.name : '');
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [value, options]);

    const filteredOptions = options.filter((opt) =>
      opt.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (option) => {
      onChange(option.id);
      setSearchTerm(option.name);
      setIsOpen(false);
      setHighlightedIndex(-1);
      if (onSelectionComplete) onSelectionComplete();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : prev));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (isOpen && highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        } else {
          setIsOpen(true);
        }
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    useEffect(() => {
      if (isOpen && listRef.current && highlightedIndex >= 0) {
        listRef.current.children[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
      }
    }, [highlightedIndex, isOpen]);

    return (
      <div className={`relative w-full ${className}`} ref={wrapperRef}>
        <input
          ref={ref}
          type="text"
          placeholder={placeholder}
          value={searchTerm}
          autoComplete="off"
          onClick={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setSearchTerm(toTitleCase(e.target.value));
            setIsOpen(true);
            setHighlightedIndex(0);
            if (e.target.value === '') onChange('');
          }}
          className="w-full bg-black/35 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/60 transition-all select-text"
        />
        {isOpen && (
          <ul
            ref={listRef}
            className="absolute z-50 w-full mt-1.5 max-h-60 overflow-y-auto bg-slate-950/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, index) => (
                <li
                  key={opt.id}
                  onClick={() => handleSelect(opt)}
                  className={`px-4 py-2.5 cursor-pointer border-b border-white/5 last:border-0 transition-colors text-sm ${
                    index === highlightedIndex ? 'bg-blue-600 text-white' : 'text-slate-200 hover:bg-blue-600/40'
                  }`}
                >
                  {opt.name}
                </li>
              ))
            ) : (
              <li className="px-4 py-2.5 text-slate-500 italic text-sm">No matches found</li>
            )}
          </ul>
        )}
      </div>
    );
  }
);

const TabButton = ({ id, label, activeTab, setActiveTab, icon: Icon }) => (
  <button
    onClick={() => setActiveTab(id)}
    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-200 whitespace-nowrap text-xs md:text-sm font-medium ${
      activeTab === id
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 border border-blue-400/40'
        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/5'
    }`}
  >
    <Icon size={15} />
    <span>{label}</span>
  </button>
);

const App = () => {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const todayStr = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState('overview');
  const [hideCommission, setHideCommission] = useState(false);

  // --- CORE DATA ---
  const [employees, setEmployees] = useState(() => safeParse('gpms_employees', []));
  const [styles, setStyles] = useState(() => safeParse('gpms_styles', []));
  const [workLogs, setWorkLogs] = useState(() => safeParse('gpms_workLogs', []));
  const [advances, setAdvances] = useState(() => safeParse('gpms_advances', []));
  const [attendance, setAttendance] = useState(() => safeParse('gpms_attendance', {}));
  const [partyPayments, setPartyPayments] = useState(() => safeParse('gpms_partyPayments', []));
  const [expenses, setExpenses] = useState(() => safeParse('gpms_expenses', []));
  const [supervisorSalary, setSupervisorSalary] = useState(() => safeParse('gpms_supervisorSalary', 0));
  const [user, setUser] = useState(null);

  // --- OVERVIEW & ATTENDANCE STATE ---
  const [overviewMonth, setOverviewMonth] = useState(currentMonthStr);
  const [attDate, setAttDate] = useState(todayStr);

  // --- WORK ENTRY STATE ---
  const [selectedEmp, setSelectedEmp] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedComponent, setSelectedComponent] = useState('');
  const [pieces, setPieces] = useState('');
  const [workMonth, setWorkMonth] = useState(currentMonthStr);
  const [editId, setEditId] = useState(null);

  // --- LOG FILTERS ---
  const [logSearch, setLogSearch] = useState('');
  const [logMonthFilter, setLogMonthFilter] = useState(currentMonthStr);
  const [logEmpFilter, setLogEmpFilter] = useState('');

  // --- EMPLOYEES STATE ---
  const [newEmpName, setNewEmpName] = useState('');
  const [editingEmpId, setEditingEmpId] = useState(null);
  const [tempEmpName, setTempEmpName] = useState('');

  // --- ADVANCES STATE ---
  const [advEmp, setAdvEmp] = useState('');
  const [advAmount, setAdvAmount] = useState('');
  const [advDate, setAdvDate] = useState(todayStr);
  const [advMode, setAdvMode] = useState('Cash');
  const [advNote, setAdvNote] = useState('');

  // --- LEDGER STATE ---
  const [payDate, setPayDate] = useState(todayStr);
  const [payParty, setPayParty] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('Bank/UPI');
  const [payNote, setPayNote] = useState('');

  const [expDate, setExpDate] = useState(todayStr);
  const [expCat, setExpCat] = useState('Machine Repair');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');

  // --- REPORTS & ANALYTICS STATE ---
  const [reportMonth, setReportMonth] = useState(currentMonthStr);
  const [reportType, setReportType] = useState('salary');
  const [expandedReportRow, setExpandedReportRow] = useState(null);
  const [expandedStyleReportId, setExpandedStyleReportId] = useState(null);

  const [analyticsStyle, setAnalyticsStyle] = useState('');
  const [analyticsOperation, setAnalyticsOperation] = useState('');
  const [analyticsMonth, setAnalyticsMonth] = useState(currentMonthStr);

  // --- STYLES & RATES STATE ---
  const [editingRate, setEditingRate] = useState(null);
  const [tempRateVal, setTempRateVal] = useState('');
  const [tempClientRateVal, setTempClientRateVal] = useState('');
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleOrderQty, setNewStyleOrderQty] = useState('');
  const [newRateName, setNewRateName] = useState('');
  const [newRatePrice, setNewRatePrice] = useState('');
  const [newClientRatePrice, setNewClientRatePrice] = useState('');
  const [activeStyleForAdd, setActiveStyleForAdd] = useState(null);

  const ratePriceInputRef = useRef(null);
  const clientRateInputRef = useRef(null);
  const rateNameInputRef = useRef(null);
  const operationInputRef = useRef(null);
  const piecesInputRef = useRef(null);

  // --- LOCALSTORAGE SYNC ---
  useEffect(() => { localStorage.setItem('gpms_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('gpms_styles', JSON.stringify(styles)); }, [styles]);
  useEffect(() => { localStorage.setItem('gpms_workLogs', JSON.stringify(workLogs)); }, [workLogs]);
  useEffect(() => { localStorage.setItem('gpms_advances', JSON.stringify(advances)); }, [advances]);
  useEffect(() => { localStorage.setItem('gpms_attendance', JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem('gpms_partyPayments', JSON.stringify(partyPayments)); }, [partyPayments]);
  useEffect(() => { localStorage.setItem('gpms_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('gpms_supervisorSalary', JSON.stringify(supervisorSalary)); }, [supervisorSalary]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => setUser(currentUser));
    return () => unsubscribe();
  }, []);

  // --- AUTH & CLOUD ---
  const handleGoogleLogin = async () => {
    try { await signInWithPopup(auth, googleProvider); } catch (error) { alert('Login Failed: ' + error.message); }
  };
  const handleLogout = async () => { await signOut(auth); };

  const uploadToCloud = async () => {
    if (!user) return alert('Please log in first.');
    try {
      await setDoc(doc(db, 'users', user.uid), {
        employees, styles, workLogs, advances, attendance, partyPayments, expenses, supervisorSalary,
        lastUpdated: new Date().toISOString()
      });
      alert('Cloud backup uploaded successfully.');
    } catch (error) {
      alert('Upload Failed: ' + error.message);
    }
  };

  const downloadFromCloud = async () => {
    if (!user) return alert('Please log in first.');
    if (!confirm('Cloud data will replace your current local data. Continue?')) return;
    try {
      const docSnap = await getDoc(doc(db, 'users', user.uid));
      if (docSnap.exists()) {
        const data = docSnap.data();
        setEmployees(data.employees || []);
        setStyles(data.styles || []);
        setWorkLogs(data.workLogs || []);
        setAdvances(data.advances || []);
        setAttendance(data.attendance || {});
        setPartyPayments(data.partyPayments || []);
        setExpenses(data.expenses || []);
        setSupervisorSalary(data.supervisorSalary || 0);
        alert('Data restored from Cloud successfully.');
      } else {
        alert('No Cloud backup found.');
      }
    } catch (error) {
      alert('Download Failed: ' + error.message);
    }
  };

  const handleEnterKey = (e, action) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      action();
    }
  };

  // --- ATTENDANCE LOGIC ---
  const setWorkerAttendance = (date, empId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [date]: { ...(prev[date] || {}), [empId]: status }
    }));
  };

  const markAllPresent = () => {
    if (employees.length === 0) return;
    const dayMap = {};
    employees.forEach((e) => { dayMap[e.id] = 'P'; });
    setAttendance((prev) => ({ ...prev, [attDate]: dayMap }));
  };

  const getEmployeeMonthlyAttendance = (empId, monthStr) => {
    let present = 0;
    let half = 0;
    let absent = 0;
    let overtime = 0;
    Object.entries(attendance).forEach(([date, records]) => {
      if (date.startsWith(monthStr) && records && records[empId]) {
        const st = records[empId];
        if (st === 'P') present += 1;
        else if (st === 'H') half += 1;
        else if (st === 'A') absent += 1;
        else if (st === 'OT') { present += 1; overtime += 1; }
      }
    });
    const effectiveDays = present + half * 0.5;
    return { present, half, absent, overtime, effectiveDays };
  };

  const todayAttStats = useMemo(() => {
    const dayRec = attendance[attDate] || {};
    let present = 0;
    let half = 0;
    let absent = 0;
    let ot = 0;
    employees.forEach((e) => {
      const s = dayRec[e.id];
      if (s === 'P') present++;
      else if (s === 'H') half++;
      else if (s === 'A') absent++;
      else if (s === 'OT') ot++;
    });
    return { present, half, absent, ot, unmarked: employees.length - (present + half + absent + ot) };
  }, [attendance, attDate, employees]);

  // --- EMPLOYEES CRUD ---
  const addEmployee = () => {
    const clean = toTitleCase(newEmpName.trim());
    if (!clean) return;
    if (employees.some((e) => e.name.toLowerCase() === clean.toLowerCase())) return alert('Employee already exists.');
    setEmployees([...employees, { id: Date.now(), name: clean }]);
    setNewEmpName('');
  };
  const saveEditEmployee = (id) => {
    const clean = toTitleCase(tempEmpName.trim());
    if (!clean) return;
    setEmployees(employees.map((e) => (e.id === id ? { ...e, name: clean } : e)));
    setEditingEmpId(null);
  };
  const deleteEmployee = (id) => {
    if (confirm('Delete this employee? Past work logs will remain preserved.')) {
      setEmployees(employees.filter((e) => e.id !== id));
    }
  };

  // --- ADVANCES CRUD ---
  const addAdvance = () => {
    const amt = parseFloat(advAmount);
    if (!advEmp || !amt || amt <= 0) return alert('Select an employee and enter a valid amount.');
    setAdvances([
      { id: Date.now(), date: advDate, empId: parseInt(advEmp, 10), amount: amt, mode: advMode, note: advNote.trim() },
      ...advances
    ]);
    setAdvAmount('');
    setAdvNote('');
  };
  const deleteAdvance = (id) => {
    if (confirm('Delete this advance record?')) setAdvances(advances.filter((a) => a.id !== id));
  };

  // --- LEDGER CRUD ---
  const addPartyPayment = () => {
    const amt = parseFloat(payAmount);
    if (!payParty.trim() || !amt || amt <= 0) return alert('Enter a party name and valid amount.');
    setPartyPayments([
      { id: Date.now(), date: payDate, party: toTitleCase(payParty.trim()), amount: amt, mode: payMode, note: payNote.trim() },
      ...partyPayments
    ]);
    setPayAmount('');
    setPayNote('');
  };

  const addExpense = () => {
    const amt = parseFloat(expAmount);
    if (!amt || amt <= 0) return alert('Enter a valid expense amount.');
    setExpenses([
      { id: Date.now(), date: expDate, category: expCat, amount: amt, note: expNote.trim() },
      ...expenses
    ]);
    setExpAmount('');
    setExpNote('');
  };

  // --- WORK ENTRY ---
  const handleWorkEntry = () => {
    const pcs = parseInt(pieces, 10);
    if (!selectedEmp || !selectedStyle || !selectedComponent || !pcs || pcs <= 0) {
      return alert('Please fill all fields with a valid positive piece count.');
    }
    const styleObj = styles.find((s) => String(s.id) === String(selectedStyle));
    if (!styleObj) return alert('Selected style not found.');
    const rateObj = styleObj.rates.find((r) => r.name === selectedComponent);
    if (!rateObj) return alert('Selected operation not found.');

    if (styleObj.orderQty && styleObj.orderQty > 0) {
      const existingPcs = workLogs
        .filter((l) => l.styleName === styleObj.name && l.component === selectedComponent && l.id !== editId)
        .reduce((sum, l) => sum + l.pieces, 0);
      if (existingPcs + pcs > styleObj.orderQty) {
        const proceed = confirm(
          `Over-Production Warning!\nStyle "${styleObj.name}" has a target order of ${styleObj.orderQty} pcs.\n"${selectedComponent}" already has ${existingPcs} pcs logged (new total: ${existingPcs + pcs} pcs).\n\nSave anyway?`
        );
        if (!proceed) return;
      }
    }

    const laborRate = parseFloat(rateObj.rate) || 0;
    const clientRate = rateObj.clientRate !== undefined && rateObj.clientRate !== '' ? parseFloat(rateObj.clientRate) : laborRate;
    const amount = pcs * laborRate;

    const payload = {
      date: workMonth,
      empId: parseInt(selectedEmp, 10),
      styleName: styleObj.name,
      component: selectedComponent,
      rate: laborRate,
      clientRate,
      pieces: pcs,
      amount
    };

    if (editId) {
      setWorkLogs(workLogs.map((log) => (log.id === editId ? { ...log, ...payload } : log)));
      setEditId(null);
      setSelectedComponent('');
      setSelectedStyle('');
      setSelectedEmp('');
    } else {
      setWorkLogs([{ id: Date.now(), ...payload }, ...workLogs]);
      setSelectedComponent('');
    }
    setPieces('');
    setTimeout(() => operationInputRef.current?.focus(), 20);
  };

  const handleEditLog = (log) => {
    setEditId(log.id);
    setWorkMonth(log.date);
    setSelectedEmp(String(log.empId));
    const styleFound = styles.find((s) => s.name === log.styleName);
    if (styleFound) setSelectedStyle(styleFound.id);
    setSelectedComponent(log.component);
    setPieces(String(log.pieces));
    setActiveTab('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditId(null);
    setPieces('');
    setSelectedComponent('');
    setSelectedStyle('');
    setSelectedEmp('');
  };

  // --- STYLES & RATES CRUD ---
  const addNewStyle = () => {
    const cleanName = toTitleCase(newStyleName.trim());
    if (!cleanName) return;
    if (styles.some((s) => s.name.toLowerCase() === cleanName.toLowerCase())) return alert('Style already exists.');
    setStyles([...styles, { id: Date.now(), name: cleanName, orderQty: parseInt(newStyleOrderQty, 10) || 0, rates: [] }]);
    setNewStyleName('');
    setNewStyleOrderQty('');
  };

  const deleteStyle = (id) => {
    if (confirm('Delete this style and all its operations?')) setStyles(styles.filter((s) => s.id !== id));
  };

  const updateRateValue = (styleId, rateIndex) => {
    setStyles(
      styles.map((s) =>
        s.id === styleId
          ? {
              ...s,
              rates: s.rates.map((r, i) =>
                i === rateIndex
                  ? { ...r, rate: parseFloat(tempRateVal) || 0, clientRate: parseFloat(tempClientRateVal) || 0 }
                  : r
              )
            }
          : s
      )
    );
    setEditingRate(null);
  };

  const addNewRateToStyle = (styleId) => {
    const cleanOp = toTitleCase(newRateName.trim());
    if (!cleanOp || newRatePrice === '') return alert('Enter operation name and labour rate.');
    const currentStyle = styles.find((s) => s.id === styleId);
    if (currentStyle.rates.some((r) => r.name.toLowerCase() === cleanOp.toLowerCase())) {
      return alert('Operation already exists in this style.');
    }
    const cost = parseFloat(newRatePrice) || 0;
    const sell = newClientRatePrice === '' ? cost : parseFloat(newClientRatePrice) || 0;
    setStyles(
      styles.map((s) =>
        s.id === styleId ? { ...s, rates: [...s.rates, { name: cleanOp, rate: cost, clientRate: sell }] } : s
      )
    );
    setNewRateName('');
    setNewRatePrice('');
    setNewClientRatePrice('');
    setTimeout(() => rateNameInputRef.current?.focus(), 40);
  };

  const deleteRateFromStyle = (styleId, rateIndex) => {
    setStyles(
      styles.map((s) => (s.id === styleId ? { ...s, rates: s.rates.filter((_, i) => i !== rateIndex) } : s))
    );
  };

  const getLogClientRate = (log) => {
    if (log.clientRate !== undefined && log.clientRate !== null) return log.clientRate;
    const masterStyle = styles.find((s) => s.name === log.styleName);
    const rateDef = masterStyle?.rates.find((r) => r.name === log.component);
    return rateDef?.clientRate !== undefined && rateDef?.clientRate !== '' ? rateDef.clientRate : log.rate;
  };

  // --- OVERVIEW METRICS ---
  const overviewMetrics = useMemo(() => {
    const mLogs = workLogs.filter((l) => l.date.startsWith(overviewMonth));
    const mAdv = advances.filter((a) => a.date.startsWith(overviewMonth));
    const mPay = partyPayments.filter((p) => p.date.startsWith(overviewMonth));
    const mExp = expenses.filter((e) => e.date.startsWith(overviewMonth));

    let totalPieces = 0;
    let totalLabor = 0;
    let totalBilling = 0;
    let grossCommission = 0;
    const empPerf = {};
    const stylePerf = {};

    mLogs.forEach((log) => {
      const cRate = getLogClientRate(log);
      const billing = log.pieces * cRate;
      const margin = cRate !== log.rate ? (cRate - log.rate) * log.pieces : 0;

      totalPieces += log.pieces;
      totalLabor += log.amount;
      totalBilling += billing;
      grossCommission += margin;

      if (!empPerf[log.empId]) {
        empPerf[log.empId] = {
          name: employees.find((e) => e.id === log.empId)?.name || 'Unknown',
          pieces: 0,
          earnings: 0
        };
      }
      empPerf[log.empId].pieces += log.pieces;
      empPerf[log.empId].earnings += log.amount;

      if (!stylePerf[log.styleName]) {
        stylePerf[log.styleName] = { name: log.styleName, pieces: 0, cost: 0, billing: 0, profit: 0 };
      }
      stylePerf[log.styleName].pieces += log.pieces;
      stylePerf[log.styleName].cost += log.amount;
      stylePerf[log.styleName].billing += billing;
      stylePerf[log.styleName].profit += margin;
    });

    const totalAdvances = mAdv.reduce((s, a) => s + a.amount, 0);
    const totalReceived = mPay.reduce((s, p) => s + p.amount, 0);
    const totalExpenses = mExp.reduce((s, e) => s + e.amount, 0);
    const fixedSal = parseFloat(supervisorSalary) || 0;
    const finalTakeHome = grossCommission + fixedSal - totalExpenses;
    const marginPct = totalBilling > 0 ? (grossCommission / totalBilling) * 100 : 0;

    return {
      totalPieces,
      totalLabor,
      totalBilling,
      grossCommission,
      marginPct,
      totalAdvances,
      netPayable: totalLabor - totalAdvances,
      totalReceived,
      partyPending: totalBilling - totalReceived,
      totalExpenses,
      fixedSal,
      finalTakeHome,
      topWorkers: Object.values(empPerf).sort((a, b) => b.earnings - a.earnings).slice(0, 5),
      topStyles: Object.values(stylePerf).sort((a, b) => b.profit - a.profit)
    };
  }, [workLogs, advances, partyPayments, expenses, supervisorSalary, employees, styles, overviewMonth]);

  // --- FILTERED WORK LOGS ---
  const filteredWorkLogs = useMemo(() => {
    return workLogs.filter((log) => {
      const matchMonth = !logMonthFilter || log.date.startsWith(logMonthFilter);
      const matchEmp = !logEmpFilter || String(log.empId) === String(logEmpFilter);
      const empName = employees.find((e) => e.id === log.empId)?.name || '';
      const q = logSearch.toLowerCase();
      const matchSearch =
        !q || empName.toLowerCase().includes(q) || log.styleName.toLowerCase().includes(q) || log.component.toLowerCase().includes(q);
      return matchMonth && matchEmp && matchSearch;
    });
  }, [workLogs, logMonthFilter, logEmpFilter, logSearch, employees]);

  // --- REPORTS ---
  const getSalaryReport = () =>
    employees.map((emp) => {
      const empLogs = workLogs.filter((log) => log.empId === emp.id && log.date.startsWith(reportMonth));
      const empAdv = advances.filter((adv) => adv.empId === emp.id && adv.date.startsWith(reportMonth));
      const att = getEmployeeMonthlyAttendance(emp.id, reportMonth);
      const totalWorkAmount = empLogs.reduce((sum, log) => sum + log.amount, 0);
      const totalAdvance = empAdv.reduce((sum, adv) => sum + adv.amount, 0);
      return {
        ...emp,
        daysWorked: att.effectiveDays,
        totalPieces: empLogs.reduce((s, l) => s + l.pieces, 0),
        totalWorkAmount,
        totalAdvance,
        netSalary: totalWorkAmount - totalAdvance,
        logs: empLogs
      };
    });

  const getStyleReport = () => {
    const monthlyLogs = workLogs.filter((log) => log.date.startsWith(reportMonth));
    const report = {};

    monthlyLogs.forEach((log) => {
      if (!report[log.styleName]) {
        report[log.styleName] = { styleName: log.styleName, totalPieces: 0, totalCost: 0, totalBilling: 0, totalMargin: 0, employees: {}, opsSummary: {} };
      }
      const styleEntry = report[log.styleName];
      const clientRate = getLogClientRate(log);
      const billing = log.pieces * clientRate;
      const margin = clientRate !== log.rate ? (clientRate - log.rate) * log.pieces : 0;

      styleEntry.totalPieces += log.pieces;
      styleEntry.totalCost += log.amount;
      styleEntry.totalBilling += billing;
      styleEntry.totalMargin += margin;

      if (!styleEntry.opsSummary[log.component]) {
        styleEntry.opsSummary[log.component] = { opName: log.component, pieces: 0, clientRate, billing: 0 };
      }
      styleEntry.opsSummary[log.component].pieces += log.pieces;
      styleEntry.opsSummary[log.component].billing += billing;

      const empName = employees.find((e) => e.id === log.empId)?.name || 'Unknown';
      if (!styleEntry.employees[log.empId]) {
        styleEntry.employees[log.empId] = { name: empName, operations: [], empTotalPieces: 0, empTotalCost: 0, empTotalMargin: 0 };
      }
      const empEntry = styleEntry.employees[log.empId];
      empEntry.empTotalPieces += log.pieces;
      empEntry.empTotalCost += log.amount;
      empEntry.empTotalMargin += margin;
      empEntry.operations.push({
        id: log.id, date: log.date, opName: log.component, pieces: log.pieces, rate: log.rate, cost: log.amount, margin, log
      });
    });

    return Object.values(report).map((s) => ({
      ...s,
      employees: Object.values(s.employees),
      opsSummary: Object.values(s.opsSummary)
    }));
  };

  // --- EXPORTS & WHATSAPP ---
  const shareSalaryWhatsApp = (empData) => {
    const text = `*Salary Summary - ${formatMonthLabel(reportMonth)}*%0AWorker: ${empData.name}%0ADays Attended: ${empData.daysWorked}%0ATotal Pieces: ${empData.totalPieces}%0AWork Amount: Rs ${empData.totalWorkAmount.toFixed(2)}%0AAdvance: Rs ${empData.totalAdvance.toFixed(2)}%0A*Net Payable: Rs ${empData.netSalary.toFixed(2)}*`;
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const exportSalaryPDF = () => {
    const docPdf = new jsPDF();
    const data = getSalaryReport();
    docPdf.setFontSize(16);
    docPdf.text(`Salary Report - ${formatMonthLabel(reportMonth)}`, 14, 18);
    autoTable(docPdf, {
      head: [['Employee', 'Days', 'Total Pcs', 'Work Amt (Rs)', 'Advance (Rs)', 'Net Pay (Rs)']],
      body: data.map((i) => [i.name, i.daysWorked, i.totalPieces, i.totalWorkAmount.toFixed(2), i.totalAdvance.toFixed(2), i.netSalary.toFixed(2)]),
      startY: 26,
      theme: 'grid'
    });
    docPdf.save(`Salary_Report_${reportMonth}.pdf`);
  };

  const exportWorkerSlipPDF = (empData) => {
    const docPdf = new jsPDF();
    docPdf.setFontSize(16);
    docPdf.text(`Salary Slip - ${empData.name}`, 14, 18);
    docPdf.setFontSize(11);
    docPdf.text(`Month: ${formatMonthLabel(reportMonth)} | Days Attended: ${empData.daysWorked}`, 14, 26);
    docPdf.text(`Work Amt: Rs ${empData.totalWorkAmount.toFixed(2)} | Advance: Rs ${empData.totalAdvance.toFixed(2)} | Net Pay: Rs ${empData.netSalary.toFixed(2)}`, 14, 33);
    autoTable(docPdf, {
      head: [['Month', 'Style', 'Operation', 'Rate', 'Pcs', 'Amount']],
      body: empData.logs.map((l) => [l.date, l.styleName, l.component, l.rate.toFixed(2), l.pieces, l.amount.toFixed(2)]),
      startY: 40,
      theme: 'grid'
    });
    docPdf.save(`Slip_${empData.name.replace(/\s+/g, '_')}_${reportMonth}.pdf`);
  };

  const exportPartyBillPDF = () => {
    const docPdf = new jsPDF();
    const data = getStyleReport();
    docPdf.setFontSize(16);
    docPdf.text(`Contractor Production Bill - ${formatMonthLabel(reportMonth)}`, 14, 18);
    const rows = [];
    let grandTotal = 0;
    data.forEach((st) => {
      st.opsSummary.forEach((op) => {
        rows.push([st.styleName, op.opName, op.pieces, op.clientRate.toFixed(2), op.billing.toFixed(2)]);
        grandTotal += op.billing;
      });
    });
    rows.push(['', '', '', 'GRAND TOTAL', `Rs ${grandTotal.toFixed(2)}`]);
    autoTable(docPdf, {
      head: [['Style', 'Operation', 'Total Pcs', 'Rate (Rs)', 'Total Amount (Rs)']],
      body: rows,
      startY: 26,
      theme: 'grid'
    });
    docPdf.save(`Party_Bill_${reportMonth}.pdf`);
  };

  const exportSalaryCSV = () => {
    const data = getSalaryReport();
    const rows = [
      ['Employee', 'Days Attended', 'Total Pieces', 'Work Amount', 'Advance', 'Net Salary'],
      ...data.map((d) => [d.name, d.daysWorked, d.totalPieces, d.totalWorkAmount.toFixed(2), d.totalAdvance.toFixed(2), d.netSalary.toFixed(2)])
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `Salary_${reportMonth}.csv`;
    link.click();
  };

  const exportData = () => {
    const data = { employees, styles, workLogs, advances, attendance, partyPayments, expenses, supervisorSalary };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `gpms_contractor_backup_${todayStr}.json`;
    link.click();
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (confirm('Overwrite all current local data with this backup?')) {
          setEmployees(data.employees || []);
          setStyles(data.styles || []);
          setWorkLogs(data.workLogs || []);
          setAdvances(data.advances || []);
          setAttendance(data.attendance || {});
          setPartyPayments(data.partyPayments || []);
          setExpenses(data.expenses || []);
          setSupervisorSalary(data.supervisorSalary || 0);
          alert('Backup restored successfully.');
        }
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const getAnalyticsData = () => {
    if (!analyticsStyle || !analyticsOperation) return { total: 0, breakdown: [] };
    const targetStyleName = styles.find((s) => String(s.id) === String(analyticsStyle))?.name;
    const filtered = workLogs.filter(
      (log) => log.date.startsWith(analyticsMonth) && log.styleName === targetStyleName && log.component === analyticsOperation
    );
    const total = filtered.reduce((sum, log) => sum + log.pieces, 0);
    const empMap = {};
    filtered.forEach((log) => { empMap[log.empId] = (empMap[log.empId] || 0) + log.pieces; });
    const breakdown = Object.entries(empMap)
      .map(([empId, pcs]) => ({ name: employees.find((e) => e.id === parseInt(empId, 10))?.name || 'Unknown', pieces: pcs }))
      .sort((a, b) => b.pieces - a.pieces);
    return { total, breakdown };
  };

  const operationOptions = selectedStyle
    ? styles.find((s) => String(s.id) === String(selectedStyle))?.rates.map((r) => ({
        id: r.name,
        name: `${r.name} - ₹${r.rate.toFixed(2)}`
      })) || []
    : [];

  const analyticsOpOptions = analyticsStyle
    ? styles.find((s) => String(s.id) === String(analyticsStyle))?.rates.map((r) => ({ id: r.name, name: r.name })) || []
    : [];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'dashboard', label: 'Work Entry', icon: ClipboardList },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'ledger', label: 'Ledger', icon: Wallet },
    { id: 'employees', label: 'Workers', icon: Users },
    { id: 'advances', label: 'Advances', icon: TrendingDown },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'styles', label: 'Styles', icon: Scissors },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans selection:bg-blue-500/30 flex flex-col items-center select-none">
      <div className="w-full max-w-6xl">
        {/* --- HEADER --- */}
        <header className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-900/40 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-md">
          <div className="text-center sm:text-left">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-300 via-indigo-200 to-cyan-300 bg-clip-text text-transparent">
              Garment Production Pro
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Supervisor Attendance, Piece-Rate Payroll & Contractor Margin</p>
          </div>
          <button
            onClick={() => setHideCommission(!hideCommission)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              hideCommission
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 shadow-lg shadow-amber-500/10'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
            title="Hide Commission & Party Rates when showing screen to workers"
          >
            {hideCommission ? <EyeOff size={15} /> : <Eye size={15} />}
            {hideCommission ? 'Privacy Mode ON' : 'Hide Commission'}
          </button>
        </header>

        {/* --- NAVIGATION --- */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {tabs.map((t) => (
            <TabButton key={t.id} id={t.id} label={t.label} icon={t.icon} activeTab={activeTab} setActiveTab={setActiveTab} />
          ))}
        </div>

        {/* --- 1. OVERVIEW DASHBOARD --- */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Executive Dashboard</h2>
                <p className="text-sm text-slate-400">{formatMonthLabel(overviewMonth)}</p>
              </div>
              <input
                type="month"
                value={overviewMonth}
                onChange={(e) => setOverviewMonth(e.target.value)}
                className="bg-black/35 text-white border border-white/15 rounded-xl px-4 py-2 text-sm focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <GlassCard className="p-4 border-l-4 border-l-blue-500">
                <div className="text-xs text-slate-400 uppercase flex items-center gap-1.5"><Layers size={14} className="text-blue-400" /> Total Pieces</div>
                <div className="text-2xl md:text-3xl font-bold text-white mt-2">{overviewMetrics.totalPieces.toLocaleString('en-IN')}</div>
                <div className="text-xs text-slate-400 mt-1">{employees.length} Active Workers</div>
              </GlassCard>
              <GlassCard className="p-4 border-l-4 border-l-red-500">
                <div className="text-xs text-slate-400 uppercase flex items-center gap-1.5"><IndianRupee size={14} className="text-red-400" /> Labour Payable</div>
                <div className="text-2xl md:text-3xl font-bold text-red-300 mt-2">₹{overviewMetrics.netPayable.toFixed(0)}</div>
                <div className="text-xs text-slate-400 mt-1">Work: ₹{overviewMetrics.totalLabor.toFixed(0)} • Adv: ₹{overviewMetrics.totalAdvances.toFixed(0)}</div>
              </GlassCard>
              {!hideCommission && (
                <>
                  <GlassCard className="p-4 border-l-4 border-l-cyan-400 bg-cyan-950/20">
                    <div className="text-xs text-cyan-300 uppercase flex items-center gap-1.5"><Award size={14} /> Gross Commission</div>
                    <div className="text-2xl md:text-3xl font-bold text-cyan-300 mt-2">₹{overviewMetrics.grossCommission.toFixed(0)}</div>
                    <div className="text-xs text-slate-400 mt-1">Bill: ₹{overviewMetrics.totalBilling.toFixed(0)} ({overviewMetrics.marginPct.toFixed(1)}%)</div>
                  </GlassCard>
                  <GlassCard className="p-4 border-l-4 border-l-emerald-400 bg-emerald-950/20">
                    <div className="text-xs text-emerald-300 uppercase flex items-center gap-1.5"><Wallet size={14} /> Net Take-Home</div>
                    <div className="text-2xl md:text-3xl font-bold text-emerald-400 mt-2">₹{overviewMetrics.finalTakeHome.toFixed(0)}</div>
                    <div className="text-xs text-slate-400 mt-1">Sal: +₹{overviewMetrics.fixedSal} • Exp: -₹{overviewMetrics.totalExpenses.toFixed(0)}</div>
                  </GlassCard>
                </>
              )}
            </div>

            {!hideCommission && (
              <GlassCard className="p-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-indigo-950/30 border-indigo-500/30">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300"><Receipt size={22} /></div>
                  <div>
                    <div className="text-sm font-semibold text-white">Party Payment Status ({formatMonthLabel(overviewMonth)})</div>
                    <div className="text-xs text-slate-400">Total Bill: ₹{overviewMetrics.totalBilling.toFixed(0)} • Received: ₹{overviewMetrics.totalReceived.toFixed(0)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400 uppercase">Pending Receivable</div>
                  <div className={`text-xl font-bold ${overviewMetrics.partyPending > 0 ? 'text-amber-300' : 'text-emerald-400'}`}>
                    ₹{overviewMetrics.partyPending.toFixed(0)}
                  </div>
                </div>
              </GlassCard>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard>
                <h3 className="text-lg font-semibold text-blue-200 mb-4 flex items-center gap-2"><Award size={18} /> Top Performers</h3>
                {overviewMetrics.topWorkers.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">No production entries for this month.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overviewMetrics.topWorkers.map((w, i) => (
                      <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500/20 text-yellow-300' : 'bg-white/10 text-slate-300'}`}>#{i + 1}</span>
                          <div>
                            <div className="text-white font-medium text-sm">{w.name}</div>
                            <div className="text-xs text-slate-400">{w.pieces} pcs</div>
                          </div>
                        </div>
                        <div className="text-emerald-400 font-bold text-sm">₹{w.earnings.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>

              <GlassCard>
                <h3 className="text-lg font-semibold text-indigo-200 mb-4 flex items-center gap-2"><Scissors size={18} /> Style Performance</h3>
                {overviewMetrics.topStyles.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">No style activity for this month.</p>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {overviewMetrics.topStyles.map((st, i) => (
                      <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/5 flex justify-between items-center">
                        <div>
                          <div className="text-white font-medium text-sm">{st.name}</div>
                          <div className="text-xs text-slate-400">{st.pieces} pcs • Labour: ₹{st.cost.toFixed(0)}</div>
                        </div>
                        {!hideCommission && (
                          <div className={`font-bold text-sm ${st.profit >= 0 ? 'text-cyan-300' : 'text-red-400'}`}>
                            +₹{st.profit.toFixed(2)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        )}

        {/* --- 2. WORK ENTRY TAB --- */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="h-fit">
              <h2 className="text-lg font-semibold mb-5 flex items-center justify-between text-blue-200">
                <span className="flex items-center gap-2"><PlusCircle size={20} /> {editId ? 'Update Entry' : 'New Work Entry'}</span>
                {editId && <button onClick={cancelEdit} className="text-xs text-red-300 bg-red-500/20 px-2.5 py-1 rounded-lg">Cancel</button>}
              </h2>
              <div className="space-y-3.5">
                <div>
                  <label className="text-slate-400 text-xs ml-1 mb-1 block">Production Month</label>
                  <GlassInput type="month" value={workMonth} onChange={(e) => setWorkMonth(e.target.value)} />
                </div>
                <GlassSelect value={selectedEmp} onChange={(e) => setSelectedEmp(e.target.value)}>
                  <option value="">Select Worker</option>
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </GlassSelect>
                <SearchableDropdown
                  options={styles}
                  value={selectedStyle}
                  onChange={(val) => { setSelectedStyle(val); setSelectedComponent(''); }}
                  placeholder="Search Style..."
                />
                {selectedStyle && (
                  <SearchableDropdown
                    ref={operationInputRef}
                    options={operationOptions}
                    value={selectedComponent}
                    onChange={(val) => setSelectedComponent(val)}
                    onSelectionComplete={() => setTimeout(() => piecesInputRef.current?.focus(), 40)}
                    placeholder="Search Operation..."
                  />
                )}
                <GlassInput
                  ref={piecesInputRef}
                  type="number"
                  min="1"
                  placeholder="Pieces Completed"
                  value={pieces}
                  onChange={(e) => setPieces(e.target.value)}
                  onKeyDown={(e) => handleEnterKey(e, handleWorkEntry)}
                />
                <button
                  onClick={handleWorkEntry}
                  className={`w-full text-white py-2.5 rounded-xl font-semibold transition-all shadow-lg ${
                    editId ? 'bg-orange-600 hover:bg-orange-500' : 'bg-blue-600 hover:bg-blue-500'
                  }`}
                >
                  {editId ? 'Update Entry' : 'Save Entry'}
                </button>
              </div>
            </GlassCard>

            <GlassCard className="lg:col-span-2 flex flex-col max-h-[640px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  Work Logs <span className="text-xs font-normal text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-full">{filteredWorkLogs.length}</span>
                </h2>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-36">
                    <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                    <input type="text" placeholder="Search..." value={logSearch} onChange={(e) => setLogSearch(e.target.value)} className="w-full bg-black/35 border border-white/10 rounded-xl pl-8 pr-2 py-1.5 text-xs text-white focus:outline-none" />
                  </div>
                  <input type="month" value={logMonthFilter} onChange={(e) => setLogMonthFilter(e.target.value)} className="bg-black/35 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none" />
                  <select value={logEmpFilter} onChange={(e) => setLogEmpFilter(e.target.value)} className="bg-black/35 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white [&>option]:bg-slate-900 focus:outline-none">
                    <option value="">All Workers</option>
                    {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="overflow-y-auto flex-1">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-white/10 text-slate-200 sticky top-0 backdrop-blur-md z-10 text-xs uppercase">
                    <tr>
                      <th className="p-3">Month</th><th className="p-3">Worker</th><th className="p-3">Style / Operation</th>
                      <th className="p-3 text-right">Pcs</th><th className="p-3 text-right">Amount</th><th className="p-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredWorkLogs.length === 0 ? (
                      <tr><td colSpan="6" className="p-6 text-center text-slate-500">No matching logs found</td></tr>
                    ) : (
                      filteredWorkLogs.map((log) => (
                        <tr key={log.id} className={`hover:bg-white/5 transition ${editId === log.id ? 'bg-orange-500/10' : ''}`}>
                          <td className="p-3 whitespace-nowrap text-xs flex items-center gap-1.5"><CalendarDays size={13} className="text-blue-400" />{log.date}</td>
                          <td className="p-3 text-white font-medium">{employees.find((e) => e.id === log.empId)?.name || 'Deleted'}</td>
                          <td className="p-3 text-slate-300 text-xs">{log.styleName} — {log.component}</td>
                          <td className="p-3 text-right">{log.pieces}</td>
                          <td className="p-3 text-right text-emerald-400 font-semibold">₹{log.amount.toFixed(2)}</td>
                          <td className="p-3 text-center flex justify-center gap-2">
                            <button onClick={() => handleEditLog(log)} className="text-blue-400 hover:text-white p-1 hover:bg-blue-500 rounded-lg"><Edit2 size={15} /></button>
                            <button onClick={() => setWorkLogs(workLogs.filter((l) => l.id !== log.id))} className="text-red-400 hover:text-white p-1 hover:bg-red-500 rounded-lg"><Trash2 size={15} /></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>
        )}

        {/* --- 3. DAILY ATTENDANCE TAB --- */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <GlassCard>
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2"><CalendarCheck className="text-blue-400" size={22} /> Daily Attendance Register</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Mark Present (P), Half Day (H), Absent (A), or Overtime (OT)</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="date"
                    value={attDate}
                    onChange={(e) => setAttDate(e.target.value)}
                    className="bg-black/35 text-white border border-white/15 rounded-xl px-3.5 py-2 text-sm focus:outline-none"
                  />
                  <button
                    onClick={markAllPresent}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
                  >
                    Mark All Present
                  </button>
                </div>
              </div>

              {/* DAILY SUMMARY PILLS */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-center">
                  <div className="text-xs text-emerald-300">Present</div>
                  <div className="text-xl font-bold text-white">{todayAttStats.present}</div>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-center">
                  <div className="text-xs text-amber-300">Half Day</div>
                  <div className="text-xl font-bold text-white">{todayAttStats.half}</div>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                  <div className="text-xs text-red-300">Absent</div>
                  <div className="text-xl font-bold text-white">{todayAttStats.absent}</div>
                </div>
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 text-center">
                  <div className="text-xs text-purple-300">Overtime</div>
                  <div className="text-xl font-bold text-white">{todayAttStats.ot}</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-400">Unmarked</div>
                  <div className="text-xl font-bold text-slate-200">{todayAttStats.unmarked}</div>
                </div>
              </div>

              {/* WORKER ATTENDANCE LIST */}
              {employees.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">Add workers in the Workers tab to mark attendance.</div>
              ) : (
                <div className="space-y-2.5">
                  {employees.map((emp) => {
                    const currentStatus = attendance[attDate]?.[emp.id] || '';
                    const monthly = getEmployeeMonthlyAttendance(emp.id, attDate.slice(0, 7));
                    return (
                      <div key={emp.id} className="bg-white/5 border border-white/10 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between items-center gap-3">
                        <div className="text-center sm:text-left">
                          <div className="text-white font-semibold text-sm">{emp.name}</div>
                          <div className="text-xs text-slate-400">
                            {formatMonthLabel(attDate.slice(0, 7))}: <span className="text-blue-300 font-medium">{monthly.effectiveDays} days</span> (P: {monthly.present}, H: {monthly.half}, A: {monthly.absent}, OT: {monthly.overtime})
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {[
                            { code: 'P', label: 'Present', active: 'bg-emerald-600 text-white border-emerald-400' },
                            { code: 'H', label: 'Half', active: 'bg-amber-600 text-white border-amber-400' },
                            { code: 'A', label: 'Absent', active: 'bg-red-600 text-white border-red-400' },
                            { code: 'OT', label: 'OT', active: 'bg-purple-600 text-white border-purple-400' }
                          ].map((btn) => (
                            <button
                              key={btn.code}
                              onClick={() => setWorkerAttendance(attDate, emp.id, btn.code)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                currentStatus === btn.code
                                  ? btn.active
                                  : 'bg-black/30 text-slate-400 border-white/10 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          </div>
        )}

        {/* --- 4. LEDGER TAB (PARTY PAYMENTS + EXPENSES + FIXED SALARY) --- */}
        {activeTab === 'ledger' && (
          <div className="space-y-6">
            <GlassCard className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-indigo-200">Fixed Monthly Supervisor Salary</h3>
                <p className="text-xs text-slate-400">Add your fixed monthly salary (if applicable) to include it in Net Take-Home</p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-48">
                <span className="text-slate-400 font-bold">₹</span>
                <GlassInput type="number" min="0" value={supervisorSalary} onChange={(e) => setSupervisorSalary(e.target.value)} placeholder="0" />
              </div>
            </GlassCard>

            <div className="grid md:grid-cols-2 gap-6">
              <GlassCard>
                <h2 className="text-lg font-bold text-emerald-300 mb-4 flex items-center gap-2"><Receipt size={18} /> Party Payment Received</h2>
                <div className="space-y-3 mb-5">
                  <div className="grid grid-cols-2 gap-3">
                    <GlassInput type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
                    <GlassSelect value={payMode} onChange={(e) => setPayMode(e.target.value)}>
                      <option value="Bank/UPI">Bank / UPI</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                    </GlassSelect>
                  </div>
                  <GlassInput placeholder="Party / Factory Name" value={payParty} onChange={(e) => setPayParty(toTitleCase(e.target.value))} />
                  <div className="grid grid-cols-2 gap-3">
                    <GlassInput type="number" min="1" placeholder="Amount ₹" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                    <GlassInput placeholder="Note (Optional)" value={payNote} onChange={(e) => setPayNote(e.target.value)} />
                  </div>
                  <button onClick={addPartyPayment} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-semibold text-sm">Record Payment</button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {partyPayments.map((p) => (
                    <div key={p.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl text-sm">
                      <div>
                        <div className="text-white font-medium">{p.party}</div>
                        <div className="text-xs text-slate-400">{p.date} • {p.mode} {p.note ? `• ${p.note}` : ''}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-400 font-mono font-bold">+₹{p.amount}</span>
                        <button onClick={() => setPartyPayments(partyPayments.filter((x) => x.id !== p.id))} className="text-slate-400 hover:text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="text-lg font-bold text-amber-300 mb-4 flex items-center gap-2"><AlertTriangle size={18} /> Overhead Expenses</h2>
                <div className="space-y-3 mb-5">
                  <div className="grid grid-cols-2 gap-3">
                    <GlassInput type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} />
                    <GlassSelect value={expCat} onChange={(e) => setExpCat(e.target.value)}>
                      <option value="Machine Repair">Machine Repair</option>
                      <option value="Thread / Material">Thread / Material</option>
                      <option value="Tea / Snacks">Tea / Snacks</option>
                      <option value="Helper / Staff">Helper / Staff</option>
                      <option value="Other">Other</option>
                    </GlassSelect>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <GlassInput type="number" min="1" placeholder="Amount ₹" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
                    <GlassInput placeholder="Remark (Optional)" value={expNote} onChange={(e) => setExpNote(e.target.value)} />
                  </div>
                  <button onClick={addExpense} className="w-full bg-amber-600 hover:bg-amber-500 text-white py-2.5 rounded-xl font-semibold text-sm">Record Expense</button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {expenses.map((ex) => (
                    <div key={ex.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl text-sm">
                      <div>
                        <div className="text-white font-medium">{ex.category}</div>
                        <div className="text-xs text-slate-400">{ex.date} {ex.note ? `• ${ex.note}` : ''}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-amber-400 font-mono font-bold">-₹{ex.amount}</span>
                        <button onClick={() => setExpenses(expenses.filter((x) => x.id !== ex.id))} className="text-slate-400 hover:text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        )}

        {/* --- 5. WORKERS TAB --- */}
        {activeTab === 'employees' && (
          <GlassCard>
            <div className="flex gap-3 mb-6 justify-center">
              <GlassInput value={newEmpName} onChange={(e) => setNewEmpName(toTitleCase(e.target.value))} onKeyDown={(e) => handleEnterKey(e, addEmployee)} placeholder="New Worker Name" className="max-w-md" />
              <button onClick={addEmployee} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 rounded-xl font-medium text-sm">Add Worker</button>
            </div>
            <div className="grid gap-2.5 max-w-2xl mx-auto">
              {employees.map((e) => (
                <div key={e.id} className="p-3.5 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center text-slate-200 hover:bg-white/10 transition">
                  {editingEmpId === e.id ? (
                    <div className="flex gap-2 flex-1 mr-3">
                      <GlassInput value={tempEmpName} onChange={(ev) => setTempEmpName(toTitleCase(ev.target.value))} onKeyDown={(ev) => handleEnterKey(ev, () => saveEditEmployee(e.id))} className="py-1 text-sm" autoFocus />
                      <button onClick={() => saveEditEmployee(e.id)} className="text-emerald-400 p-1"><Check size={18} /></button>
                      <button onClick={() => setEditingEmpId(null)} className="text-slate-400 p-1"><X size={18} /></button>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium">{e.name}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditingEmpId(e.id); setTempEmpName(e.name); }} className="text-blue-400 hover:text-white p-1"><Edit2 size={15} /></button>
                        <button onClick={() => deleteEmployee(e.id)} className="text-red-400 hover:text-white p-1"><Trash2 size={15} /></button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* --- 6. ADVANCES TAB --- */}
        {activeTab === 'advances' && (
          <div className="grid md:grid-cols-2 gap-6">
            <GlassCard>
              <h2 className="text-lg font-bold text-red-300 mb-4">Record Worker Advance</h2>
              <div className="space-y-3">
                <GlassInput type="date" value={advDate} onChange={(e) => setAdvDate(e.target.value)} />
                <GlassSelect value={advEmp} onChange={(e) => setAdvEmp(e.target.value)}>
                  <option value="">Select Worker</option>
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </GlassSelect>
                <div className="grid grid-cols-2 gap-3">
                  <GlassInput type="number" min="1" placeholder="Amount ₹" value={advAmount} onChange={(e) => setAdvAmount(e.target.value)} onKeyDown={(e) => handleEnterKey(e, addAdvance)} />
                  <GlassSelect value={advMode} onChange={(e) => setAdvMode(e.target.value)}>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank">Bank</option>
                  </GlassSelect>
                </div>
                <GlassInput placeholder="Remark / Note (Optional)" value={advNote} onChange={(e) => setAdvNote(e.target.value)} onKeyDown={(e) => handleEnterKey(e, addAdvance)} />
                <button onClick={addAdvance} className="w-full bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl font-semibold text-sm">Save Advance</button>
              </div>
            </GlassCard>

            <GlassCard>
              <h2 className="text-lg font-bold text-white mb-4">Advance History</h2>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {advances.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">No advances recorded.</p>
                ) : (
                  advances.map((a) => (
                    <div key={a.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl text-sm">
                      <div>
                        <div className="text-white font-medium">{employees.find((e) => e.id === a.empId)?.name || 'Deleted'}</div>
                        <div className="text-xs text-slate-400">{a.date} • {a.mode || 'Cash'} {a.note ? `• ${a.note}` : ''}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-red-400 font-mono font-bold">-₹{a.amount}</span>
                        <button onClick={() => deleteAdvance(a.id)} className="text-slate-400 hover:text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>
        )}

        {/* --- 7. REPORTS TAB --- */}
        {activeTab === 'reports' && (
          <GlassCard>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
              <div className="bg-black/40 p-1 rounded-xl flex border border-white/10">
                <button onClick={() => setReportType('salary')} className={`px-4 py-1.5 rounded-lg text-sm font-medium ${reportType === 'salary' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Salary Report</button>
                <button onClick={() => setReportType('style')} className={`px-4 py-1.5 rounded-lg text-sm font-medium ${reportType === 'style' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Style & Party Bill</button>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <input type="month" value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} className="bg-black/35 text-white border border-white/15 rounded-xl p-2 text-sm" />
                {reportType === 'salary' ? (
                  <>
                    <button onClick={exportSalaryPDF} className="bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold"><Printer size={15} /> Salary PDF</button>
                    <button onClick={exportSalaryCSV} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold"><FileSpreadsheet size={15} /> CSV</button>
                  </>
                ) : (
                  !hideCommission && (
                    <button onClick={exportPartyBillPDF} className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold"><Receipt size={15} /> Party Bill PDF</button>
                  )
                )}
              </div>
            </div>

            {reportType === 'salary' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-slate-300 border-collapse">
                  <thead className="bg-white/10 text-blue-200 text-xs uppercase">
                    <tr>
                      <th className="p-3 rounded-tl-xl">Worker</th><th className="p-3 text-center">Days</th><th className="p-3 text-center">Pcs</th>
                      <th className="p-3 text-right">Work Amt</th><th className="p-3 text-right">Adv</th>
                      <th className="p-3 text-right">Net Pay</th><th className="p-3 text-center rounded-tr-xl">Share / Slip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {getSalaryReport().map((d) => (
                      <React.Fragment key={d.id}>
                        <tr onClick={() => setExpandedReportRow(expandedReportRow === d.id ? null : d.id)} className="cursor-pointer hover:bg-white/5">
                          <td className="p-3 font-medium text-white flex items-center gap-2">
                            {expandedReportRow === d.id ? <ChevronUp size={15} className="text-blue-400" /> : <ChevronDown size={15} className="text-slate-500" />}
                            {d.name}
                          </td>
                          <td className="p-3 text-center text-xs text-slate-300">{d.daysWorked}</td>
                          <td className="p-3 text-center"><span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full">{d.totalPieces}</span></td>
                          <td className="p-3 text-right">₹{d.totalWorkAmount.toFixed(2)}</td>
                          <td className="p-3 text-right text-red-400">-₹{d.totalAdvance.toFixed(2)}</td>
                          <td className="p-3 text-right font-bold text-emerald-400">₹{d.netSalary.toFixed(2)}</td>
                          <td className="p-3 text-center flex justify-center gap-1.5">
                            <button onClick={(e) => { e.stopPropagation(); exportWorkerSlipPDF(d); }} className="text-xs bg-white/10 hover:bg-blue-600 text-white px-2 py-1 rounded-lg">PDF</button>
                            <button onClick={(e) => { e.stopPropagation(); shareSalaryWhatsApp(d); }} className="text-xs bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white p-1.5 rounded-lg" title="Share on WhatsApp"><MessageCircle size={14} /></button>
                          </td>
                        </tr>
                        {expandedReportRow === d.id && (
                          <tr>
                            <td colSpan="7" className="p-0">
                              <div className="bg-slate-950/60 p-4 border-y border-white/10">
                                <table className="w-full text-xs text-slate-400">
                                  <thead>
                                    <tr className="border-b border-white/10 text-slate-500">
                                      <th className="py-1">Month</th><th className="py-1">Style</th><th className="py-1">Operation</th>
                                      <th className="py-1 text-right">Rate</th><th className="py-1 text-right">Pcs</th><th className="py-1 text-right">Amount</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {d.logs.map((log) => (
                                      <tr key={log.id} className="border-b border-white/5 last:border-0">
                                        <td className="py-1.5">{log.date}</td><td className="py-1.5 text-blue-300">{log.styleName}</td>
                                        <td className="py-1.5 text-white">{log.component}</td><td className="py-1.5 text-right">₹{log.rate.toFixed(2)}</td>
                                        <td className="py-1.5 text-right">{log.pieces}</td><td className="py-1.5 text-right text-emerald-400">₹{log.amount.toFixed(2)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'style' && (
              <div className="space-y-4">
                {getStyleReport().length === 0 ? (
                  <div className="text-center p-8 text-slate-500">No data found for {formatMonthLabel(reportMonth)}</div>
                ) : (
                  getStyleReport().map((style, idx) => (
                    <div key={idx} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                      <div onClick={() => setExpandedStyleReportId(expandedStyleReportId === idx ? null : idx)} className="p-4 hover:bg-white/5 cursor-pointer flex justify-between items-center">
                        <div>
                          <h3 className="font-bold text-lg text-indigo-300 flex items-center gap-2">
                            {expandedStyleReportId === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />} {style.styleName}
                          </h3>
                          <p className="text-xs text-slate-400 ml-6">Total Production: {style.totalPieces} pcs</p>
                        </div>
                        <div className="text-right flex gap-6">
                          <div><div className="text-xs text-slate-500 uppercase">Labour Cost</div><div className="text-red-300 font-bold">₹{style.totalCost.toFixed(2)}</div></div>
                          {!hideCommission && (
                            <>
                              <div><div className="text-xs text-slate-500 uppercase">Party Bill</div><div className="text-emerald-300 font-bold">₹{style.totalBilling.toFixed(2)}</div></div>
                              <div><div className="text-xs text-slate-500 uppercase">Commission</div><div className="font-bold text-lg text-cyan-400">₹{style.totalMargin.toFixed(2)}</div></div>
                            </>
                          )}
                        </div>
                      </div>
                      {expandedStyleReportId === idx && (
                        <div className="bg-black/25 p-4 border-t border-white/10 space-y-3">
                          {style.employees.map((emp, eIdx) => (
                            <div key={eIdx} className="bg-white/5 rounded-xl p-3">
                              <div className="flex justify-between items-center mb-2 border-b border-white/5 pb-1 text-xs">
                                <span className="font-bold text-white text-sm">{emp.name}</span>
                                <span className="text-slate-400">Pcs: {emp.empTotalPieces} • Cost: ₹{emp.empTotalCost.toFixed(2)}</span>
                              </div>
                              <table className="w-full text-xs text-slate-400">
                                <thead>
                                  <tr className="text-slate-500 text-left">
                                    <th className="pb-1">Operation</th><th className="pb-1 text-right">Pcs</th><th className="pb-1 text-right">Rate</th>
                                    <th className="pb-1 text-right">Cost</th>{!hideCommission && <th className="pb-1 text-right">Comm.</th>}<th className="pb-1 text-center">Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {emp.operations.map((op) => (
                                    <tr key={op.id} className="border-b border-white/5 last:border-0">
                                      <td className="py-1 text-slate-200">{op.opName}</td><td className="py-1 text-right">{op.pieces}</td>
                                      <td className="py-1 text-right">₹{op.rate.toFixed(2)}</td><td className="py-1 text-right text-red-400">₹{op.cost.toFixed(2)}</td>
                                      {!hideCommission && <td className="py-1 text-right text-cyan-400">{op.margin > 0 ? `₹${op.margin.toFixed(2)}` : '-'}</td>}
                                      <td className="py-1 text-center flex justify-center gap-2">
                                        <button onClick={() => handleEditLog(op.log)} className="text-blue-400 hover:text-white"><Edit2 size={12} /></button>
                                        <button onClick={() => setWorkLogs(workLogs.filter((l) => l.id !== op.id))} className="text-red-400 hover:text-white"><Trash2 size={12} /></button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </GlassCard>
        )}

        {/* --- 8. ANALYTICS TAB --- */}
        {activeTab === 'analytics' && (
          <GlassCard>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Operation Analysis</h2>
                <p className="text-sm text-slate-400">Track piece output per style and operation</p>
              </div>
              <input type="month" value={analyticsMonth} onChange={(e) => setAnalyticsMonth(e.target.value)} className="bg-black/35 text-white border border-white/15 rounded-xl p-2 text-sm" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <SearchableDropdown options={styles} value={analyticsStyle} onChange={(val) => { setAnalyticsStyle(val); setAnalyticsOperation(''); }} placeholder="1. Select Style..." />
              {analyticsStyle && <SearchableDropdown options={analyticsOpOptions} value={analyticsOperation} onChange={setAnalyticsOperation} placeholder="2. Select Operation..." />}
            </div>
            {analyticsStyle && analyticsOperation && (
              <div>
                <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 p-5 rounded-2xl mb-6 flex justify-between items-center">
                  <div>
                    <div className="text-blue-300 text-xs uppercase font-semibold">Total Output</div>
                    <div className="text-4xl font-bold text-white">{getAnalyticsData().total} <span className="text-base text-slate-400 font-normal">Pcs</span></div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-sm">{analyticsOperation}</div>
                    <div className="text-white font-medium">{styles.find((s) => String(s.id) === String(analyticsStyle))?.name}</div>
                  </div>
                </div>
                <div className="grid gap-3">
                  {getAnalyticsData().breakdown.map((item, idx) => (
                    <div key={idx} className="bg-white/5 p-3.5 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${idx === 0 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-700 text-slate-400'}`}>{idx + 1}</div>
                        <span className="font-medium text-white">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-24 h-2 bg-slate-800 rounded-full hidden sm:block overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(item.pieces / getAnalyticsData().total) * 100}%` }} />
                        </div>
                        <span className="font-bold text-blue-300 w-16 text-right">{item.pieces} pcs</span>
                      </div>
                    </div>
                  ))}
                  {getAnalyticsData().breakdown.length === 0 && <div className="text-center p-6 text-slate-500">No production data found.</div>}
                </div>
              </div>
            )}
          </GlassCard>
        )}

        {/* --- 9. STYLES TAB --- */}
        {activeTab === 'styles' && (
          <div className="space-y-6">
            <GlassCard>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <GlassInput value={newStyleName} onChange={(e) => setNewStyleName(toTitleCase(e.target.value))} onKeyDown={(e) => handleEnterKey(e, addNewStyle)} className="sm:max-w-sm" placeholder="New Style / Contract Name" />
                <GlassInput type="number" min="0" value={newStyleOrderQty} onChange={(e) => setNewStyleOrderQty(e.target.value)} onKeyDown={(e) => handleEnterKey(e, addNewStyle)} className="sm:max-w-[160px]" placeholder="Order Qty (Pcs)" />
                <button onClick={addNewStyle} className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-xl whitespace-nowrap text-sm font-semibold">+ Add Style</button>
              </div>
            </GlassCard>
            <div className="grid gap-6">
              {styles.map((style) => {
                const meaningfulRates = style.rates.filter((r) => {
                  const cost = r.rate || 0;
                  const sell = r.clientRate !== undefined && r.clientRate !== '' ? r.clientRate : cost;
                  return cost !== sell;
                });
                const totalLabor = meaningfulRates.reduce((sum, r) => sum + r.rate, 0);
                const totalProfit = meaningfulRates.reduce((sum, r) => sum + ((r.clientRate || r.rate) - r.rate), 0);

                return (
                  <GlassCard key={style.id}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-xl text-indigo-300">{style.name}</h3>
                        {style.orderQty > 0 && <span className="text-xs text-blue-300 bg-blue-500/20 px-2.5 py-0.5 rounded-full">Target Order: {style.orderQty} Pcs</span>}
                      </div>
                      <button onClick={() => deleteStyle(style.id)} className="text-red-400 text-xs hover:bg-red-500/20 px-2.5 py-1 rounded-lg">Delete</button>
                    </div>
                    <div className="bg-black/35 rounded-xl p-3.5 mb-4 flex justify-between items-center text-sm border border-white/10">
                      <div><span className="text-slate-400 text-xs uppercase block">Total Cost / Pc</span><span className="text-red-300 font-bold">₹{totalLabor.toFixed(2)}</span></div>
                      {!hideCommission && (
                        <div className="text-right"><span className="text-slate-400 text-xs uppercase block">Commission / Pc</span><span className={`font-bold text-xl ${totalProfit >= 0 ? 'text-cyan-400' : 'text-red-500'}`}>₹{totalProfit.toFixed(2)}</span></div>
                      )}
                    </div>
                    <div className="space-y-2">
                      {style.rates.map((r, idx) => {
                        const sellVal = r.clientRate !== undefined && r.clientRate !== '' ? r.clientRate : r.rate;
                        const isPassThrough = r.rate === sellVal;
                        return (
                          <div key={idx} className={`p-2.5 rounded-xl grid grid-cols-12 gap-2 items-center text-sm ${isPassThrough ? 'bg-white/5 opacity-60' : 'bg-white/10'}`}>
                            <div className="col-span-4 text-slate-200 truncate font-medium">{r.name}</div>
                            {editingRate?.styleId === style.id && editingRate?.rateIndex === idx ? (
                              <div className="col-span-8 flex gap-2 justify-end items-center">
                                <input type="number" value={tempRateVal} onChange={(e) => setTempRateVal(e.target.value)} className="w-16 bg-red-900/40 border border-red-500/50 rounded px-1 text-right text-white" autoFocus />
                                <input type="number" value={tempClientRateVal} onChange={(e) => setTempClientRateVal(e.target.value)} onKeyDown={(e) => handleEnterKey(e, () => updateRateValue(style.id, idx))} className="w-16 bg-emerald-900/40 border border-emerald-500/50 rounded px-1 text-right text-white" />
                                <button onClick={() => updateRateValue(style.id, idx)} className="text-emerald-400"><Check size={16} /></button>
                                <button onClick={() => setEditingRate(null)} className="text-slate-400"><X size={16} /></button>
                              </div>
                            ) : (
                              <>
                                <div className="col-span-2 text-right text-red-400">₹{r.rate.toFixed(2)}</div>
                                <div className="col-span-2 text-right text-emerald-400">{hideCommission ? '—' : `₹${sellVal.toFixed(2)}`}</div>
                                <div className={`col-span-2 text-right font-bold ${sellVal - r.rate >= 0 ? 'text-cyan-300' : 'text-red-500'}`}>{hideCommission ? '—' : `₹${(sellVal - r.rate).toFixed(2)}`}</div>
                                <div className="col-span-2 flex gap-2 justify-center">
                                  <button onClick={() => { setEditingRate({ styleId: style.id, rateIndex: idx }); setTempRateVal(r.rate); setTempClientRateVal(sellVal); }} className="text-blue-400 hover:text-white"><Edit2 size={14} /></button>
                                  <button onClick={() => deleteRateFromStyle(style.id, idx)} className="text-red-400 hover:text-white"><Trash2 size={14} /></button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                      {activeStyleForAdd === style.id ? (
                        <div className="bg-blue-600/10 border border-blue-500/50 p-2.5 rounded-xl grid grid-cols-12 gap-2 items-center mt-2">
                          <div className="col-span-4"><GlassInput ref={rateNameInputRef} placeholder="Op Name" className="text-sm py-1.5" value={newRateName} onChange={(e) => setNewRateName(toTitleCase(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ratePriceInputRef.current?.focus(); } }} autoFocus /></div>
                          <div className="col-span-3"><GlassInput ref={ratePriceInputRef} placeholder="Labour ₹" type="number" className="text-sm py-1.5 text-right" value={newRatePrice} onChange={(e) => setNewRatePrice(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); clientRateInputRef.current?.focus(); } }} /></div>
                          <div className="col-span-3"><GlassInput ref={clientRateInputRef} placeholder="Party ₹" type="number" className="text-sm py-1.5 text-right" value={newClientRatePrice} onChange={(e) => setNewClientRatePrice(e.target.value)} onKeyDown={(e) => handleEnterKey(e, () => addNewRateToStyle(style.id))} /></div>
                          <div className="col-span-2 flex justify-center gap-1">
                            <button onClick={() => addNewRateToStyle(style.id)} className="text-emerald-400 p-1"><Check size={16} /></button>
                            <button onClick={() => setActiveStyleForAdd(null)} className="text-red-400 p-1"><X size={16} /></button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setActiveStyleForAdd(style.id)} className="w-full border border-dashed border-white/15 text-slate-400 rounded-xl p-2.5 text-sm hover:bg-white/5 hover:text-white flex justify-center items-center gap-1 mt-2">
                          <Plus size={16} /> Add Operation
                        </button>
                      )}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        )}

        {/* --- 10. SETTINGS TAB --- */}
        {activeTab === 'settings' && (
          <GlassCard className="text-center">
            <h2 className="text-2xl font-bold text-white mb-6">Cloud & Data Management</h2>
            <div className="mb-8 bg-indigo-950/40 border border-indigo-500/30 p-6 rounded-2xl">
              <Cloud size={44} className="mx-auto text-indigo-400 mb-2" />
              <h3 className="text-lg font-semibold text-indigo-200 mb-4">Google Cloud Sync</h3>
              {!user ? (
                <button onClick={handleGoogleLogin} className="bg-white text-slate-900 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 mx-auto hover:bg-slate-100"><LogIn size={18} /> Sign in with Google</button>
              ) : (
                <div className="space-y-4">
                  <p className="text-indigo-300 text-sm">Signed in as: <span className="font-bold text-white">{user.displayName}</span></p>
                  <div className="flex gap-3 justify-center flex-wrap">
                    <button onClick={uploadToCloud} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl flex items-center gap-2 text-sm font-medium"><Upload size={16} /> Upload Backup</button>
                    <button onClick={downloadFromCloud} className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2 rounded-xl flex items-center gap-2 text-sm font-medium"><Download size={16} /> Restore Backup</button>
                  </div>
                  <button onClick={handleLogout} className="text-red-400 text-xs hover:underline flex items-center gap-1 mx-auto"><LogOut size={13} /> Sign Out</button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-600/10 border border-blue-500/30 p-4 rounded-2xl">
                <h3 className="font-semibold text-blue-200 mb-2 text-sm">Local Backup</h3>
                <button onClick={exportData} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl w-full flex items-center justify-center gap-2 text-sm font-medium"><Save size={15} /> Export JSON</button>
              </div>
              <div className="bg-emerald-600/10 border border-emerald-500/30 p-4 rounded-2xl">
                <h3 className="font-semibold text-emerald-200 mb-2 text-sm">Restore Backup</h3>
                <label className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl w-full flex items-center justify-center gap-2 cursor-pointer text-sm font-medium">
                  <Upload size={15} /> Import JSON
                  <input type="file" accept=".json" onChange={importData} className="hidden" />
                </label>
              </div>
            </div>

            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-left flex justify-between items-center">
              <div>
                <h4 className="text-red-300 font-bold text-sm">Danger Zone</h4>
                <p className="text-xs text-slate-400">Permanently clear all local data and reset the application.</p>
              </div>
              <button onClick={() => { if (confirm('DANGER: Delete all local data?')) { localStorage.clear(); window.location.reload(); } }} className="text-red-400 text-xs border border-red-500/40 px-3.5 py-2 rounded-xl hover:bg-red-500/20 font-semibold">Reset Everything</button>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
};

export default App;
