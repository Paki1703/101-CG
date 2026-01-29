import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Button,
  Box,
  AppBar,
  Toolbar,
  Snackbar,
  Chip,
  Tab,
  Tabs,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Tooltip,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TableChartIcon from '@mui/icons-material/TableChart';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityIcon from '@mui/icons-material/Visibility';
import axios from 'axios';

// === Конфигурация API ===
const API_CONFIG = {
  BASE_URL: process.env.NODE_ENV === 'production' 
    ? 'https://app.101-group.ru' 
    : '',
  LOGIN: 'smet4ikcg@gmail.com',
  PASSWORD: 'Smet4ik_2704',
  COMPANY_ID: '9449ee5e-707d-4946-8e48-c6257d91a098',
  API_TIMEOUT: 15000,
};

// === Типы ===
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface DashboardData {
  summary: {
    companies: number;
    contractors: number;
    objects: number;
    services: number;
    expenses: number;
    income: number;
    lastUpdated: string;
  };
  recent: {
    expenses: any[];
    income: any[];
  };
}

interface TableModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  data: any[];
  columns: string[];
  loading?: boolean;
}

// Компонент модального окна для таблиц
const DataTableModal: React.FC<TableModalProps> = ({ open, onClose, title, data, columns, loading }) => {
  const [filteredData, setFilteredData] = useState<any[]>(data);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  useEffect(() => {
    setFilteredData(data);
  }, [data]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setFilteredData(data);
      return;
    }

    const lowercasedTerm = term.toLowerCase();
    const filtered = data.filter(item => {
      return columns.some(column => {
        const value = item[column];
        if (value && typeof value === 'string') {
          return value.toLowerCase().includes(lowercasedTerm);
        }
        return false;
      });
    });
    setFilteredData(filtered);
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });

    const sortedData = [...filteredData].sort((a, b) => {
      if (a[key] < b[key]) {
        return direction === 'asc' ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    setFilteredData(sortedData);
  };

  const handleExport = () => {
    const csvContent = [
      columns.join(','),
      ...filteredData.map(row => 
        columns.map(col => {
          const value = row[col];
          if (value === null || value === undefined) return '';
          if (typeof value === 'string') return `"${value.replace(/"/g, '""')}"`;
          return value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${title}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const formatCellValue = (value: any, column: string) => {
    if (value === null || value === undefined) return '-';
    
    if (column.toLowerCase().includes('amount') || 
        column.toLowerCase().includes('sum') || 
        column.toLowerCase().includes('total') ||
        column.toLowerCase().includes('price') ||
        column.toLowerCase().includes('cost')) {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;
      if (!isNaN(numValue)) {
        return new Intl.NumberFormat('ru-RU', {
          style: 'currency',
          currency: 'RUB',
          minimumFractionDigits: 0,
        }).format(numValue);
      }
    }
    
    if (column.toLowerCase().includes('date') || column.toLowerCase().includes('created') || column.toLowerCase().includes('updated')) {
      try {
        const date = new Date(value);
        return date.toLocaleDateString('ru-RU');
      } catch {
        // не дата
      }
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Да' : 'Нет';
    }
    
    return String(value);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '80vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <TableChartIcon sx={{ mr: 1 }} />
            <Typography variant="h6">{title}</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <CircularProgress />
            <Typography sx={{ ml: 2 }}>Загрузка данных...</Typography>
          </Box>
        ) : (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <TextField
                placeholder="Поиск..."
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                sx={{ width: 300 }}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
              <Box>
                <Tooltip title="Экспорт в CSV">
                  <IconButton onClick={handleExport}>
                    <DownloadIcon />
                  </IconButton>
                </Tooltip>
                <Chip 
                  label={`${filteredData.length} из ${data.length} записей`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </Box>
            </Box>

            <TableContainer sx={{ maxHeight: 'calc(80vh - 200px)' }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {columns.map((column) => (
                      <TableCell 
                        key={column}
                        onClick={() => handleSort(column)}
                        sx={{ 
                          cursor: 'pointer',
                          backgroundColor: 'primary.main',
                          color: 'white',
                          fontWeight: 'bold',
                          '&:hover': {
                            backgroundColor: 'primary.dark',
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {column}
                          {sortConfig?.key === column && (
                            <Typography sx={{ ml: 1, fontSize: '0.8rem' }}>
                              {sortConfig.direction === 'asc' ? '↑' : '↓'}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          {searchTerm ? 'По вашему запросу ничего не найдено' : 'Нет данных для отображения'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row, index) => (
                      <TableRow 
                        key={row.id || index}
                        hover
                        sx={{ 
                          '&:nth-of-type(odd)': { backgroundColor: 'action.hover' },
                          '&:hover': { backgroundColor: 'action.selected' }
                        }}
                      >
                        {columns.map((column) => (
                          <TableCell key={column}>
                            {formatCellValue(row[column], column)}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                Обновлено: {new Date().toLocaleString('ru-RU')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Нажмите на заголовок столбца для сортировки
              </Typography>
            </Box>
          </>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Закрыть</Button>
        <Button variant="contained" onClick={handleExport} startIcon={<DownloadIcon />}>
          Экспорт
        </Button>
      </DialogActions>
    </Dialog>
  );
};

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// Создаем экземпляр axios с настройками по умолчанию
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info' as 'success' | 'error' | 'info' | 'warning',
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('101group_token'));
  const [showLogin, setShowLogin] = useState(false);
  const [connected, setConnected] = useState(!!localStorage.getItem('101group_token'));
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  
  // Состояния для таблиц
  const [tableModal, setTableModal] = useState<{
    open: boolean;
    type: 'companies' | 'contractors' | 'objects' | 'services' | 'expenses' | 'incomes' | null;
    loading: boolean;
    data: any[];
    title: string;
  }>({
    open: false,
    type: null,
    loading: false,
    data: [],
    title: '',
  });

  // === Вспомогательные функции ===
  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({ open: true, message, severity });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Неизвестно';
    }
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const saveToken = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem('101group_token', newToken);
    setConnected(true);
  };

  const clearToken = () => {
    setToken(null);
    localStorage.removeItem('101group_token');
    setConnected(false);
    setDashboardData(null);
  };

  // === Авторизация ===
  const authenticate = useCallback(async () => {
    console.log('🔍 [AUTH] Начало процесса авторизации...');
    
    try {
      setLoading(true);
      setError(null);

      const authEndpoints = [
        {
          name: 'sign-in',
          url: '/api/auth/sign-in/',
          data: {
            login: API_CONFIG.LOGIN,
            password: API_CONFIG.PASSWORD,
          }
        },
        {
          name: 'login',
          url: '/api/user/login/',
          data: {
            email: API_CONFIG.LOGIN,
            password: API_CONFIG.PASSWORD,
          }
        }
      ];

      for (const endpoint of authEndpoints) {
        console.log(`➡️ [AUTH] Попытка: POST ${endpoint.url}`);
        try {
          const response = await apiClient.post(endpoint.url, endpoint.data);
          
          if (response.data.access || response.data.token) {
            const token = response.data.access || response.data.token;
            console.log('🔑 [AUTH] Получен токен');
            saveToken(token);
            showSnackbar('✅ Авторизация успешна', 'success');
            return token;
          }
        } catch (err: any) {
          console.error(`❌ [AUTH] Ошибка при ${endpoint.url}:`, err.message);
        }
      }

      throw new Error('Ни один эндпоинт авторизации не сработал');
    } catch (err: any) {
      console.error('💥 [AUTH] КРИТИЧЕСКАЯ ОШИБКА авторизации:', err.message);
      setError(err.message || 'Не удалось подключиться к API');
      clearToken();
      showSnackbar('❌ Ошибка авторизации. Проверьте подключение к интернету.', 'error');
      
      setRetryCount(prev => prev + 1);
      return null;
    } finally {
      console.log('🔚 [AUTH] Процесс авторизации завершён');
      setLoading(false);
    }
  }, []);

  // === Загрузка компаний ===
  const loadCompanies = useCallback(async (authToken: string) => {
    try {
      console.log('🏢 Загрузка компаний...');
      const response = await apiClient.get('/api/user/company-list/', {
        headers: {
          'Authorization': `JWT ${authToken}`,
        },
        params: { timestamp: 0 },
      });
      
      console.log('✅ Компании загружены:', response.data?.length || 0, 'записей');
      return Array.isArray(response.data) ? response.data : [];
    } catch (err: any) {
      console.error('❌ Ошибка загрузки компаний:', err.message);
      return [];
    }
  }, []);

  // === Загрузка контрагентов ===
  const loadContractors = useCallback(async (authToken: string) => {
    try {
      console.log('👥 Загрузка контрагентов...');
      const response = await apiClient.get('/api/contractor/list/', {
        headers: {
          'Authorization': `JWT ${authToken}`,
        },
        params: { 
          id: API_CONFIG.COMPANY_ID,
          timestamp: 0 
        },
      });
      
      console.log('✅ Контрагенты загружены:', response.data?.length || 0, 'записей');
      return Array.isArray(response.data) ? response.data : [];
    } catch (err: any) {
      console.error('❌ Ошибка загрузки контрагентов:', err.message);
      return [];
    }
  }, []);

  // === Загрузка объектов ===
  const loadObjects = useCallback(async (authToken: string) => {
    try {
      console.log('🏗️ Загрузка объектов...');
      const response = await apiClient.get('/api/object/list/', {
        headers: {
          'Authorization': `JWT ${authToken}`,
        },
        params: { 
          id: API_CONFIG.COMPANY_ID,
          timestamp: 0 
        },
      });
      
      console.log('✅ Объекты загружены:', response.data?.length || 0, 'записей');
      return Array.isArray(response.data) ? response.data : [];
    } catch (err: any) {
      console.error('❌ Ошибка загрузки объектов:', err.message);
      return [];
    }
  }, []);

  // === Загрузка услуг ===
  const loadServices = useCallback(async (authToken: string) => {
    try {
      console.log('🔧 Загрузка услуг...');
      const response = await apiClient.get('/api/service/list/', {
        headers: {
          'Authorization': `JWT ${authToken}`,
        },
        params: { 
          id: API_CONFIG.COMPANY_ID,
          timestamp: 0 
        },
      });
      
      console.log('✅ Услуги загружены:', response.data?.length || 0, 'записей');
      return Array.isArray(response.data) ? response.data : [];
    } catch (err: any) {
      console.error('❌ Ошибка загрузки услуг:', err.message);
      return [];
    }
  }, []);

  // === Загрузка расходов (исправленная - используем actual_expenses) ===
const loadExpenses = useCallback(async (authToken: string) => {
  try {
    console.log('💰 Загрузка расходов...');
    
    const response = await apiClient.get('/api/transaction/expense/list/', {
      headers: {
        'Authorization': `JWT ${authToken}`,
      },
      params: { 
        id: API_CONFIG.COMPANY_ID,
        timestamp: 0 
      },
    });
    
    console.log(`✅ Расходы загружены: ${response.data?.length || 0} записей`);
    
    // Отладочная информация о структуре данных
    if (response.data && response.data.length > 0) {
      console.log('🔍 Структура первой записи расходов:');
      const firstExpense = response.data[0];
      console.log('- ID:', firstExpense.id);
      console.log('- actual_expenses:', firstExpense.actual_expenses, `(тип: ${typeof firstExpense.actual_expenses})`);
      console.log('- Все поля:', Object.keys(firstExpense));
      
      // Выводим actual_expenses для всех записей
      response.data.forEach((expense: any, index: number) => {
        console.log(`💰 Запись ${index + 1}: actual_expenses =`, expense.actual_expenses);
      });
    }
    
    return Array.isArray(response.data) ? response.data : [];
  } catch (err: any) {
    console.error('❌ Ошибка загрузки расходов:', err.message);
    return [];
  }
}, []);

  // === Загрузка доходов ===
  const loadIncome = useCallback(async (authToken: string) => {
    try {
      console.log('💵 Загрузка доходов...');
      
      const endpoints = [
        {
          url: '/api/transaction/income/list/',
          headers: { 'Authorization': `JWT ${authToken}` },
          params: { id: API_CONFIG.COMPANY_ID, timestamp: 0 }
        },
        {
          url: '/api/transaction/income/list/',
          headers: { 'Authorization': `Bearer ${authToken}` },
          params: { id: API_CONFIG.COMPANY_ID, timestamp: 0 }
        },
        {
          url: '/api/transactions/',
          headers: { 'Authorization': `JWT ${authToken}` },
          params: { id: API_CONFIG.COMPANY_ID, type: 'income', timestamp: 0 }
        },
        {
          url: '/api/transactions/',
          headers: { 'Authorization': `JWT ${authToken}` },
          params: { company_id: API_CONFIG.COMPANY_ID, transaction_type: 'income', timestamp: 0 }
        }
      ];
      
      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 Пробуем: ${endpoint.url}`, endpoint.params);
          
          const response = await apiClient.get(endpoint.url, {
            headers: endpoint.headers,
            params: endpoint.params
          });
          
          if (response.data && Array.isArray(response.data)) {
            console.log(`✅ Доходы загружены: ${response.data.length} записей`);
            return response.data;
          }
        } catch (err: any) {
          console.log(`❌ Не сработало ${endpoint.url}:`, err.message);
        }
      }
      
      console.log('⚠️ Все эндпоинты доходов не сработали');
      return [];
    } catch (err: any) {
      console.error('❌ Ошибка загрузки доходов:', err.message);
      return [];
    }
  }, []);

  // === Загрузка всех данных ===
  // === Загрузка всех данных (с исправленным расчётом расходов) ===
const loadAllData = useCallback(async (authToken: string) => {
  try {
    setLoading(true);
    setError(null);
    
    console.log('🔄 Начало загрузки всех данных...');
    
    // Параллельная загрузка данных
    const [companies, contractors, objects, services, expenses, income] = await Promise.all([
      loadCompanies(authToken),
      loadContractors(authToken),
      loadObjects(authToken),
      loadServices(authToken),
      loadExpenses(authToken),
      loadIncome(authToken)
    ]);

    console.log('📊 Итоги загрузки:', {
      companies: companies.length,
      contractors: contractors.length,
      objects: objects.length,
      services: services.length,
      expenses: expenses.length,
      income: income.length
    });

    // РАСЧЕТ РАСХОДОВ - используем поле actual_expenses
    const totalExpenses = expenses.reduce((sum: number, expense: any) => {
      const actualExpenses = expense.actual_expenses;
      let amount = 0;
      
      if (actualExpenses !== undefined && actualExpenses !== null) {
        if (typeof actualExpenses === 'number') {
          amount = actualExpenses;
        } else if (typeof actualExpenses === 'string') {
          // Убираем пробелы, заменяем запятые на точки
          const cleanedValue = actualExpenses.replace(/\s+/g, '').replace(',', '.');
          const parsedValue = parseFloat(cleanedValue);
          if (!isNaN(parsedValue)) {
            amount = parsedValue;
          } else {
            console.warn(`⚠️ Не удалось преобразовать actual_expenses в число: "${actualExpenses}"`);
          }
        }
      } else {
        console.warn(`⚠️ Поле actual_expenses отсутствует или равно null/undefined в записи:`, expense.id);
      }
      
      console.log(`💰 Расход: ${amount} (из actual_expenses: ${actualExpenses})`);
      
      return sum + amount;
    }, 0);
    
    console.log(`💰 ИТОГОВАЯ СУММА РАСХОДОВ: ${totalExpenses} руб.`);
    
    // РАСЧЕТ ДОХОДОВ
    const totalIncome = income.reduce((sum: number, inc: any) => {
      const possibleAmountFields = ['amount', 'sum', 'total', 'value', 'income', 'revenue', 'actual_income'];
      
      let amount = 0;
      for (const field of possibleAmountFields) {
        if (inc[field] !== undefined && inc[field] !== null) {
          const value = inc[field];
          if (typeof value === 'number') {
            amount = value;
            break;
          } else if (typeof value === 'string') {
            const cleanedValue = value.replace(/\s+/g, '').replace(',', '.');
            const parsedValue = parseFloat(cleanedValue);
            if (!isNaN(parsedValue)) {
              amount = parsedValue;
              break;
            }
          }
        }
      }
      
      return sum + amount;
    }, 0);
    
    console.log(`💰 Итоговая сумма доходов: ${totalIncome}`);

    // Создаем форматированные данные для отображения
    const formatTransaction = (transaction: any, type: 'expense' | 'income') => {
      // Для расходов используем actual_expenses
      const amount = type === 'expense' 
        ? (() => {
            const value = transaction.actual_expenses;
            if (typeof value === 'number') return value;
            if (typeof value === 'string') {
              const cleanedValue = value.replace(/\s+/g, '').replace(',', '.');
              const parsedValue = parseFloat(cleanedValue);
              return isNaN(parsedValue) ? 0 : parsedValue;
            }
            return 0;
          })()
        : (() => {
            const possibleFields = ['amount', 'sum', 'total', 'value', 'income'];
            for (const field of possibleFields) {
              if (transaction[field] !== undefined && transaction[field] !== null) {
                const value = transaction[field];
                if (typeof value === 'number') return value;
                if (typeof value === 'string') {
                  const cleanedValue = value.replace(/\s+/g, '').replace(',', '.');
                  const parsedValue = parseFloat(cleanedValue);
                  if (!isNaN(parsedValue)) return parsedValue;
                }
              }
            }
            return 0;
          })();
      
      // Ищем описание
      const description = 
        transaction.description || 
        transaction.comment || 
        transaction.name || 
        (type === 'expense' ? 'Расход' : 'Доход');
      
      // Ищем дату
      const date = 
        transaction.date || 
        transaction.created_at || 
        transaction.transaction_date ||
        new Date().toISOString();
      
      // Ищем категорию
      const category = 
        transaction.category || 
        transaction.type || 
        (type === 'expense' ? 'Расход' : 'Доход');

      return {
        id: transaction.id || transaction.guid || Math.random().toString(36).substr(2, 9),
        description: description.substring(0, 100),
        amount: amount,
        date: date,
        category: category,
        // Сохраняем исходные данные для отладки
        _original: transaction
      };
    };

    const data: DashboardData = {
      summary: {
        companies: companies.length,
        contractors: contractors.length,
        objects: objects.length,
        services: services.length,
        expenses: totalExpenses,
        income: totalIncome,
        lastUpdated: new Date().toISOString()
      },
      recent: {
        // Берем последние 5 записей каждого типа
        expenses: expenses.slice(-5).map((exp: any) => formatTransaction(exp, 'expense')),
        income: income.slice(-5).map((inc: any) => formatTransaction(inc, 'income'))
      }
    };

    console.log('✅ Данные успешно загружены и обработаны');
    console.log('💰 ФИНАНСОВЫЕ ИТОГИ:', {
      'Общие расходы': `${totalExpenses} руб.`,
      'Общие доходы': `${totalIncome} руб.`,
      'Чистая прибыль': `${totalIncome - totalExpenses} руб.`,
      'Количество записей расходов': expenses.length
    });

    // Подробный отчёт по расходам
    if (expenses.length > 0) {
      console.log('📋 ДЕТАЛЬНЫЙ ОТЧЕТ ПО РАСХОДАМ:');
      expenses.forEach((exp: any, index: number) => {
        console.log(`${index + 1}. ID: ${exp.id || 'N/A'}`);
        console.log(`   actual_expenses: ${exp.actual_expenses} (${typeof exp.actual_expenses})`);
        console.log(`   description: ${exp.description || exp.comment || 'Нет описания'}`);
      });
    }

    setDashboardData(data);
    showSnackbar('✅ Данные успешно загружены', 'success');
    
    // Сброс счетчика попыток при успехе
    setRetryCount(0);
    
  } catch (err: any) {
    console.error('💥 Ошибка загрузки данных:', err);
    setError('Ошибка загрузки данных: ' + err.message);
    showSnackbar('❌ Ошибка загрузки данных', 'error');
    
    if (retryCount >= 3) {
      clearToken();
      showSnackbar('⚠️ Требуется повторная авторизация', 'warning');
    }
  } finally {
    setLoading(false);
  }
}, [loadCompanies, loadContractors, loadObjects, loadServices, loadExpenses, loadIncome, retryCount]);

  // === ФУНКЦИИ ДЛЯ РАБОТЫ С ТАБЛИЦАМИ ===
  const openTable = async (type: 'companies' | 'contractors' | 'objects' | 'services' | 'expenses' | 'incomes') => {
    if (!token) {
      showSnackbar('❌ Для просмотра данных требуется авторизация', 'error');
      setShowLogin(true);
      return;
    }

    setTableModal({
      open: true,
      type,
      loading: true,
      data: [],
      title: getTableTitle(type),
    });

    try {
      let data: any[] = [];
      
      switch (type) {
        case 'companies':
          data = await loadCompanies(token);
          break;
        case 'contractors':
          data = await loadContractors(token);
          break;
        case 'objects':
          data = await loadObjects(token);
          break;
        case 'services':
          data = await loadServices(token);
          break;
        case 'expenses':
          data = await loadExpenses(token);
          break;
        case 'incomes':
          data = await loadIncome(token);
          break;
      }

      const formattedData = formatDataForTable(data, type);
      
      setTableModal(prev => ({
        ...prev,
        loading: false,
        data: formattedData,
      }));

      showSnackbar(`✅ Загружено ${formattedData.length} записей`, 'success');
      
    } catch (error: any) {
      console.error(`Ошибка загрузки данных для таблицы ${type}:`, error);
      setTableModal(prev => ({
        ...prev,
        loading: false,
      }));
      showSnackbar(`❌ Ошибка загрузки данных: ${error.message}`, 'error');
    }
  };

  const closeTable = () => {
    setTableModal({
      open: false,
      type: null,
      loading: false,
      data: [],
      title: '',
    });
  };

  const getTableTitle = (type: string): string => {
    const titles: Record<string, string> = {
      companies: 'Таблица: Компании',
      contractors: 'Таблица: Контрагенты',
      objects: 'Таблица: Объекты',
      services: 'Таблица: Услуги',
      expenses: 'Таблица: Расходы',
      incomes: 'Таблица: Доходы',
    };
    return titles[type] || `Таблица: ${type}`;
  };

  const formatDataForTable = (data: any[], type: string): any[] => {
    if (!Array.isArray(data) || data.length === 0) return [];
  
    return data.map((item, index) => {
      const formattedItem: any = { id: item.id || item.guid || `row-${index}` };
      
      Object.keys(item).forEach(key => {
        if (!['_id', '__v'].includes(key)) {
          // Для расходов добавляем форматирование actual_expenses
          if (type === 'expenses' && key === 'actual_expenses') {
            const value = item[key];
            if (typeof value === 'number') {
              formattedItem[key] = value;
            } else if (typeof value === 'string') {
              formattedItem[key] = parseFloat(value.replace(/\s+/g, '').replace(',', '.')) || 0;
            } else {
              formattedItem[key] = 0;
            }
          } else {
            formattedItem[key] = item[key];
          }
        }
      });
  
      return formattedItem;
    });
  };

  const getTableColumns = (): string[] => {
    if (tableModal.data.length === 0) return [];
    
    const firstItem = tableModal.data[0];
    const columns = Object.keys(firstItem);
    
    const filteredColumns = columns.filter(col => col !== 'id');
    
    if (columns.includes('id')) {
      return ['id', ...filteredColumns];
    }
    
    return columns;
  };

  // === Инициализация ===
  const initialize = useCallback(async () => {
    console.log('🚀 Запуск инициализации приложения...');
    setError(null);
    
    if (token) {
      try {
        await loadAllData(token);
      } catch (err) {
        console.log('🔄 Токен недействителен, пробуем переавторизоваться...');
        const authToken = await authenticate();
        if (authToken) {
          await loadAllData(authToken);
        }
      }
      return;
    }
    
    const authToken = await authenticate();
    if (authToken) {
      await loadAllData(authToken);
    }
    
    console.log('🔚 Инициализация завершена');
  }, [authenticate, loadAllData, token]);

  // === Обработчики ===
  const handleLogin = async () => {
    console.log('🖱️ Нажата кнопка "Войти"');
    await authenticate();
    setShowLogin(false);
  };

  const handleLogout = () => {
    clearToken();
    showSnackbar('✅ Вы вышли из системы', 'info');
  };

  const handleRetry = () => {
    initialize();
  };

  // === Рендер дашборда ===
  const renderDashboard = () => {
    if (!connected || !dashboardData) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center', bgcolor: '#fff8e1' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <ErrorIcon sx={{ fontSize: 60, color: '#f57c00' }} />
            <Typography variant="h5" fontWeight="bold" color="#e65100">
              Не подключено к API
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500 }}>
              Для работы с реальными данными требуется подключение к серверу 101 Group.
              Нажмите "Войти в систему" для авторизации.
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<LoginIcon />}
                onClick={() => setShowLogin(true)}
                disabled={loading}
              >
                Войти в систему
              </Button>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRetry}
                disabled={loading}
              >
                Повторить попытку
              </Button>
            </Box>
            {retryCount > 0 && (
              <Alert severity="warning" sx={{ mt: 2, maxWidth: 500 }}>
                Не удалось подключиться после {retryCount} попыток.
                {retryCount >= 3 && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Совет: Проверьте настройки CORS или используйте браузер с отключенной CORS-политикой для разработки.
                  </Typography>
                )}
              </Alert>
            )}
          </Box>
        </Paper>
      );
    }

    return (
      <>
        <Paper sx={{ p: 3, mb: 4, bgcolor: '#e8f5e9' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 40, mr: 2 }} />
              <Box>
                <Typography variant="h6">
                  ✅ Подключено к 101 Group API
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Обновлено: {formatDate(dashboardData.summary.lastUpdated)}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleLogout}
                disabled={loading}
              >
                Выйти
              </Button>
              <Button
                variant="contained"
                onClick={initialize}
                disabled={loading}
                startIcon={<RefreshIcon />}
              >
                Обновить
              </Button>
            </Box>
          </Box>
        </Paper>

        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          📊 Основные показатели
        </Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { 
              icon: <BusinessIcon />, 
              label: 'Компании', 
              value: dashboardData.summary.companies, 
              color: '#1976d2',
              description: 'Зарегистрированные компании'
            },
            { 
              icon: <PeopleIcon />, 
              label: 'Контрагенты', 
              value: dashboardData.summary.contractors, 
              color: '#2e7d32',
              description: 'Партнеры и клиенты'
            },
            { 
              icon: <HomeIcon />, 
              label: 'Объекты', 
              value: dashboardData.summary.objects, 
              color: '#ed6c02',
              description: 'Строительные объекты'
            },
            { 
              icon: <SettingsIcon />, 
              label: 'Услуги', 
              value: dashboardData.summary.services, 
              color: '#9c27b0',
              description: 'Предоставляемые услуги'
            },
          ].map((metric, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{ 
                height: '100%', 
                borderLeft: `4px solid ${metric.color}`,
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3
                }
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ color: metric.color, mr: 1 }}>{metric.icon}</Box>
                    <Typography color="text.secondary">{metric.label}</Typography>
                  </Box>
                  <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', color: metric.color }}>
                    {metric.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    {metric.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 3 }}>
          💰 Финансовый обзор
        </Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card sx={{ 
              bgcolor: '#e8f5e9', 
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)'
              }
            }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 48, color: '#2e7d32', mb: 2 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                  {formatCurrency(dashboardData.summary.income)}
                </Typography>
                <Typography variant="h6" sx={{ mt: 1, color: '#2e7d32' }}>
                  Общие доходы
                </Typography>
                <Chip 
                  label={`${dashboardData.recent.income.length} операций`} 
                  size="small" 
                  sx={{ mt: 2, bgcolor: '#c8e6c9' }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ 
              bgcolor: '#ffebee', 
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)'
              }
            }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingDownIcon sx={{ fontSize: 48, color: '#c62828', mb: 2 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#c62828' }}>
                  {formatCurrency(dashboardData.summary.expenses)}
                </Typography>
                <Typography variant="h6" sx={{ mt: 1, color: '#c62828' }}>
                  Общие расходы
                </Typography>
                <Chip 
                  label={`${dashboardData.recent.expenses.length} операций`} 
                  size="small" 
                  sx={{ mt: 2, bgcolor: '#ffcdd2' }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ 
              bgcolor: '#e3f2fd', 
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)'
              }
            }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <AttachMoneyIcon sx={{ fontSize: 48, color: '#1976d2', mb: 2 }} />
                <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                  {formatCurrency(dashboardData.summary.income - dashboardData.summary.expenses)}
                </Typography>
                <Typography variant="h6" sx={{ mt: 1, color: '#1976d2' }}>
                  Чистая прибыль
                </Typography>
                <Chip 
                  label={dashboardData.summary.income - dashboardData.summary.expenses >= 0 ? "Прибыль" : "Убыток"} 
                  size="small" 
                  color={dashboardData.summary.income - dashboardData.summary.expenses >= 0 ? "success" : "error"}
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {(dashboardData.recent.expenses.length > 0 || dashboardData.recent.income.length > 0) && (
          <Grid container spacing={3}>
            {dashboardData.recent.expenses.length > 0 && (
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6">
                        📉 Последние расходы
                      </Typography>
                      <Chip 
                        label={`${dashboardData.recent.expenses.length} записей`} 
                        size="small" 
                        color="error"
                        variant="outlined"
                      />
                    </Box>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Описание</TableCell>
                            <TableCell align="right">Сумма</TableCell>
                            <TableCell>Категория</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dashboardData.recent.expenses.map((expense, index) => (
                            <TableRow key={index} hover>
                              <TableCell>
                                <Typography variant="body2">{expense.description}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {expense.date ? formatDate(expense.date) : '-'}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography color="error.main" fontWeight="bold">
                                  -{formatCurrency(expense.amount || 0)}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={expense.category || 'Без категории'} 
                                  size="small" 
                                  variant="outlined"
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            )}
            
            {dashboardData.recent.income.length > 0 && (
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6">
                        📈 Последние доходы
                      </Typography>
                      <Chip 
                        label={`${dashboardData.recent.income.length} записей`} 
                        size="small" 
                        color="success"
                        variant="outlined"
                      />
                    </Box>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Описание</TableCell>
                            <TableCell align="right">Сумма</TableCell>
                            <TableCell>Категория</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dashboardData.recent.income.map((income, index) => (
                            <TableRow key={index} hover>
                              <TableCell>
                                <Typography variant="body2">{income.description}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {income.date ? formatDate(income.date) : '-'}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography color="success.main" fontWeight="bold">
                                  +{formatCurrency(income.amount || 0)}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={income.category || 'Без категории'} 
                                  size="small" 
                                  variant="outlined"
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        )}

        {process.env.NODE_ENV !== 'production' && connected && dashboardData && (
          <Paper sx={{ p: 2, mt: 4, bgcolor: '#f5f5f5' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              🐛 Отладочная информация
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2">
                  Расходов загружено: {dashboardData.recent.expenses.length} записей
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2">
                  Доходов загружено: {dashboardData.recent.income.length} записей
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        )}
      </>
    );
  };

  // === Рендер страницы данных ===
  const renderDataPage = () => {
    if (!connected || !dashboardData) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            📋 Данные недоступны
          </Typography>
          <Typography color="text.secondary" paragraph>
            Для доступа к данным необходимо подключение к API.
          </Typography>
          <Button
            variant="contained"
            startIcon={<LoginIcon />}
            onClick={() => setShowLogin(true)}
          >
            Войти в систему
          </Button>
        </Paper>
      );
    }

    const dataCards = [
      { 
        name: 'Компании', 
        count: dashboardData.summary.companies, 
        icon: <BusinessIcon />, 
        color: '#1976d2',
        type: 'companies' as const,
        description: 'Список компаний в системе'
      },
      { 
        name: 'Контрагенты', 
        count: dashboardData.summary.contractors, 
        icon: <PeopleIcon />, 
        color: '#2e7d32',
        type: 'contractors' as const,
        description: 'Партнеры, клиенты и поставщики'
      },
      { 
        name: 'Объекты', 
        count: dashboardData.summary.objects, 
        icon: <HomeIcon />, 
        color: '#ed6c02',
        type: 'objects' as const,
        description: 'Строительные объекты и помещения'
      },
      { 
        name: 'Услуги', 
        count: dashboardData.summary.services, 
        icon: <SettingsIcon />, 
        color: '#9c27b0',
        type: 'services' as const,
        description: 'Предоставляемые услуги'
      },
      { 
        name: 'Расходы', 
        count: dashboardData.recent.expenses.length, 
        icon: <TrendingDownIcon />, 
        color: '#c62828',
        type: 'expenses' as const,
        description: 'Финансовые расходы'
      },
      { 
        name: 'Доходы', 
        count: dashboardData.recent.income.length, 
        icon: <TrendingUpIcon />, 
        color: '#2e7d32',
        type: 'incomes' as const,
        description: 'Финансовые доходы'
      },
    ];

    return (
      <Box>
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          📋 Доступные данные
        </Typography>
        
        <Grid container spacing={3}>
          {dataCards.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.name}>
              <Card 
                sx={{ 
                  height: '100%',
                  borderLeft: `4px solid ${item.color}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: item.count > 0 ? 'pointer' : 'default',
                  '&:hover': {
                    transform: item.count > 0 ? 'translateY(-8px)' : 'none',
                    boxShadow: item.count > 0 ? 6 : 1,
                    backgroundColor: item.count > 0 ? '#fafafa' : 'inherit',
                  }
                }}
                onClick={item.count > 0 ? () => openTable(item.type) : undefined}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ 
                      color: item.color, 
                      mr: 1,
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      {item.icon}
                    </Box>
                    <Typography variant="h6">{item.name}</Typography>
                  </Box>
                  
                  <Typography variant="h2" sx={{ 
                    fontWeight: 'bold', 
                    color: item.color,
                    textAlign: 'center',
                    my: 2
                  }}>
                    {item.count}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ 
                    textAlign: 'center',
                    mb: 2 
                  }}>
                    {item.description}
                  </Typography>
                  
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mt: 2
                  }}>
                    <Chip 
                      label={item.count > 0 ? 'Доступно для просмотра' : 'Нет данных'}
                      size="small"
                      color={item.count > 0 ? 'success' : 'default'}
                      variant={item.count > 0 ? 'filled' : 'outlined'}
                    />
                    
                    {item.count > 0 && (
                      <Button
                        variant="text"
                        size="small"
                        endIcon={<VisibilityIcon />}
                        onClick={(e) => {
                          e.stopPropagation();
                          openTable(item.type);
                        }}
                      >
                        Просмотр
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper sx={{ p: 2, mt: 4, bgcolor: '#e3f2fd' }}>
          <Typography variant="body2">
            💡 <strong>Как использовать:</strong> Нажмите на любую карточку для просмотра детальной таблицы с данными. 
            В таблице вы можете сортировать данные, искать по ним и экспортировать в CSV.
          </Typography>
        </Paper>

        {connected && dashboardData && (
          <Paper sx={{ p: 3, mt: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TableChartIcon sx={{ mr: 1 }} />
              Быстрый доступ ко всем таблицам
            </Typography>
            
            <Grid container spacing={2}>
              {dataCards.filter(item => item.count > 0).map((item) => (
                <Grid item xs={12} sm={6} md={4} key={item.name}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={item.icon}
                    onClick={() => openTable(item.type)}
                    sx={{
                      justifyContent: 'flex-start',
                      py: 1.5,
                      color: item.color,
                      borderColor: item.color,
                      '&:hover': {
                        borderColor: item.color,
                        backgroundColor: `${item.color}10`,
                      }
                    }}
                  >
                    <Box sx={{ textAlign: 'left' }}>
                      <Typography variant="body1" fontWeight="bold">
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.count} записей
                      </Typography>
                    </Box>
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}
      </Box>
    );
  };

  // === Инициализация при монтировании ===
  useEffect(() => {
    console.log('🚀 Компонент App смонтирован, запускаем initialize()');
    initialize();
  }, [initialize]);

  return (

    <div className="App">
      <AppBar position="static" color="primary" elevation={3}>
        <Toolbar>
          <AnalyticsIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            101 Group Dashboard
          </Typography>
          <Chip
            label={connected ? "Online" : "Offline"}
            size="small"
            color={connected ? "success" : "error"}
            variant="outlined"
            sx={{ color: 'white', borderColor: 'white' }}
          />
        </Toolbar>
      </AppBar>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Tabs value={tabValue} onChange={handleTabChange} centered variant="fullWidth">
          <Tab icon={<AnalyticsIcon />} label="Дашборд" />
          <Tab icon={<TableChartIcon />} label="Данные" />
          <Tab icon={<SearchIcon />} label="Поиск" />
          <Tab icon={<SettingsIcon />} label="Настройки" />
        </Tabs>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 3, mb: 4 }}>
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            onClose={() => setError(null)}
            action={
              <Button color="inherit" size="small" onClick={handleRetry}>
                Повторить
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {loading && (
          <Box display="flex" flexDirection="column" alignItems="center" my={4}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {connected ? 'Загрузка данных...' : 'Подключение...'}
            </Typography>
          </Box>
        )}

        <TabPanel value={tabValue} index={0}>
          {renderDashboard()}
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          {renderDataPage()}
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <SearchIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Поиск по данным
            </Typography>
            <Typography color="text.secondary" paragraph>
              Поиск по контрагентам, объектам и финансовым операциям.
            </Typography>
            <TextField
              fullWidth
              placeholder="Введите для поиска..."
              variant="outlined"
              sx={{ maxWidth: 500, mx: 'auto' }}
            />
            <Alert severity="info" sx={{ maxWidth: 500, mx: 'auto', mt: 2 }}>
              Для использования поиска необходимо подключение к API
            </Alert>
          </Paper>
        </TabPanel>
        <TabPanel value={tabValue} index={3}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom>
              ⚙️ Настройки подключения
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom color="primary">
                      Статус подключения
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, mb: 3 }}>
                      {connected ? (
                        <>
                          <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                          <Typography>✅ Подключено к 101 Group API</Typography>
                        </>
                      ) : (
                        <>
                          <ErrorIcon color="error" sx={{ mr: 1 }} />
                          <Typography>❌ Нет подключения</Typography>
                        </>
                      )}
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      <Button 
                        variant="contained" 
                        size="small" 
                        startIcon={<RefreshIcon />}
                        onClick={initialize}
                        disabled={loading}
                      >
                        Проверить подключение
                      </Button>
                      {!connected && (
                        <Button 
                          variant="contained" 
                          size="small" 
                          color="secondary"
                          startIcon={<LoginIcon />}
                          onClick={() => setShowLogin(true)}
                        >
                          Войти в систему
                        </Button>
                      )}
                      {connected && (
                        <Button 
                          variant="outlined" 
                          size="small" 
                          color="error"
                          onClick={handleLogout}
                        >
                          Выйти
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom color="primary">
                      Информация о системе
                    </Typography>
                    <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 1, mt: 1 }}>
                      <Typography variant="caption" display="block" gutterBottom>
                        Режим работы:
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {process.env.NODE_ENV === 'production' ? 'Production' : 'Development'}
                      </Typography>
                      
                      <Typography variant="caption" display="block" gutterBottom sx={{ mt: 2 }}>
                        API URL:
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                        {process.env.NODE_ENV === 'production' 
                          ? API_CONFIG.BASE_URL 
                          : 'http://localhost:3000 (proxy → ' + API_CONFIG.BASE_URL + ')'}
                      </Typography>
                      
                      <Typography variant="caption" display="block" gutterBottom sx={{ mt: 2 }}>
                        Компания ID:
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {API_CONFIG.COMPANY_ID}
                      </Typography>
                      
                      {dashboardData?.summary?.lastUpdated && (
                        <>
                          <Typography variant="caption" display="block" gutterBottom sx={{ mt: 2 }}>
                            Последнее обновление:
                          </Typography>
                          <Typography variant="body2">
                            {formatDate(dashboardData.summary.lastUpdated)}
                          </Typography>
                        </>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>

        <Dialog open={showLogin} onClose={() => setShowLogin(false)}>
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <LockIcon sx={{ mr: 1, color: 'primary.main' }} />
              Вход в систему
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Авторизация в системе 101 Group API
            </Typography>
            
            <Alert severity="info" sx={{ mb: 3 }}>
              Используются данные из конфигурации:
              <br />
              <strong>Логин:</strong> {API_CONFIG.LOGIN}
              <br />
              <strong>Компания ID:</strong> {API_CONFIG.COMPANY_ID}
            </Alert>
            
            {retryCount > 0 && (
              <Alert severity="warning">
                Предыдущих попыток: {retryCount}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowLogin(false)}>
              Отмена
            </Button>
            <Button 
              variant="contained" 
              onClick={handleLogin}
              disabled={loading}
              startIcon={<LoginIcon />}
            >
              Войти
            </Button>
          </DialogActions>
        </Dialog>

        <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            © 2026 101 Group • Подключение: {connected ? 'Прямое API' : 'Не подключено'} • 
            Данные: {connected && dashboardData ? 'Реальные' : 'Нет данных'} •
            Попыток: {retryCount}
          </Typography>
        </Box>

        <DataTableModal
          open={tableModal.open}
          onClose={closeTable}
          title={tableModal.title}
          data={tableModal.data}
          columns={tableModal.data.length > 0 ? getTableColumns() : []}
          loading={tableModal.loading}
        />
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </div>
  );
}