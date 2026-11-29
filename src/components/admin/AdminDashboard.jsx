import React, {
  useEffect,
  useState,
} from 'react';

import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  ShoppingBag,
  Users,
  Truck,
  X,
  CheckCircle,
  Clock,
  Eye,
  TrendingUp,
  CalendarDays,
  ArrowUpRight,
  CircleDollarSign,
  Activity,
  LayoutDashboard,
  ClipboardList,
  Utensils,
  Bike,
  ShieldCheck,
  LogOut,
} from 'lucide-react';

import { RestaurantLogo } from "../common/RestaurantLogo";
import { useRestaurant } from "../../context/RestaurantContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

import {
  createDeliveryStaff,
  deleteDeliveryStaff,
  deleteCustomer,
  getCustomers,
  getAdmins,
  createAdmin,
  suspendAdmin,
  activateAdmin,
  deleteAdmin,
} from "../../API";
import { isStrongPassword } from "../../utils/passwordValidation";

const AdminDashboard = () => {
  const { language } = useLanguage();
  const isSw = language === "sw";
  const tx = (sw, en) => isSw ? sw : en;
  const { currentUser, logout } = useAuth();
  const isOwner = currentUser?.is_owner === true;

  const {
    menuItems,
    orders,
    deliveryStaff,
    refreshDeliveryStaff,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleStock,
    assignOrderToStaff,
    confirmOrderPayment,
    rejectOrderPayment,
    deleteOrder,
  } = useRestaurant();


  // ===============================
  // STATES
  // ===============================

  const [activeTab, setActiveTab] =
    useState('dashboard');

  const [searchQuery, setSearchQuery] =
    useState('');

  const [selectedOrder, setSelectedOrder] =
    useState(null);

  const [selectedStaffId, setSelectedStaffId] =
    useState('');

  const [isDeliveryModalOpen, setIsDeliveryModalOpen] =
    useState(false);

  const [isMenuModalOpen, setIsMenuModalOpen] =
    useState(false);

  const [editingMenuItem, setEditingMenuItem] =
    useState(null);

  const [toast, setToast] =
    useState(null);

  const [customers, setCustomers] = useState([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);

  // OWNER ADMIN MANAGEMENT
  const [admins, setAdmins] = useState([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });


  // ===============================
  // DELIVERY FORM
  // ===============================

  const [deliveryForm, setDeliveryForm] =
    useState({
      full_name: '',
      email: '',
      phone: '',
      address: '',
      password: '',
    });


  // ===============================
  // MENU FORM
  // ===============================

  const [menuForm, setMenuForm] =
    useState({
      name: '',
      description: '',
      price: '',
      category: 'Foods',
      image: '',
      prepTime: '15-20 min',
      inStock: true,
      availableUntil: '',
      availabilityNoteOption: 'available',
      availabilityMessage: '',
    });


  // ===============================
  // SELECT FIRST DELIVERY STAFF
  // ===============================

  useEffect(() => {
    if (
      !selectedStaffId &&
      deliveryStaff.length > 0
    ) {
      setSelectedStaffId(
        deliveryStaff[0].id
      );
    }
  }, [
    deliveryStaff,
    selectedStaffId,
  ]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderCode = params.get('orderCode');

    if (!orderCode) return;

    const matchedOrder = orders.find((item) => item.id === orderCode);
    if (matchedOrder) {
      setSelectedOrder(matchedOrder);
    }

    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('orderCode');
    window.history.replaceState({}, '', cleanUrl.toString());
  }, [orders]);


  // ===============================
  // TOAST
  // ===============================

  const showToast = (
    message,
    type = 'success'
  ) => {
    setToast({
      message,
      type,
    });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };


  // ===============================
  // ADD DELIVERY ACCOUNT
  // ===============================

  const handleAddDelivery = async (
    e
  ) => {
    e.preventDefault();

    try {

      if (
        !deliveryForm.full_name ||
        !deliveryForm.email ||
        !deliveryForm.password
      ) {
        showToast(
          'Jina, email na password vinahitajika',
          'error'
        );
        return;
      }


      if (!isStrongPassword(deliveryForm.password)) {
        showToast(
          'Password lazima iwe na herufi 8 au zaidi, herufi kubwa na ndogo, namba na alama maalum',
          'error'
        );
        return;
      }


      await createDeliveryStaff({
        full_name:
          deliveryForm.full_name,

        email:
          deliveryForm.email,

        password:
          deliveryForm.password,

        phone:
          deliveryForm.phone,

        address:
          deliveryForm.address,
      });


      await refreshDeliveryStaff();


      showToast(
        'Delivery account imetengenezwa successfully!',
        'success'
      );


      setDeliveryForm({
        full_name: '',
        email: '',
        phone: '',
        address: '',
        password: '',
      });


      setIsDeliveryModalOpen(false);

    } catch (error) {

      console.error(
        'CREATE DELIVERY ERROR:',
        error
      );

      showToast(
        error.message ||
          'Imeshindikana kutengeneza account',
        'error'
      );
    }
  };

  // ===============================

// ===============================
// OWNER ADMIN MANAGEMENT
// ===============================

const handleLoadAdmins = async () => {
  if (!isOwner) return;

  setIsLoadingAdmins(true);

  try {
    const data = await getAdmins();
    setAdmins(Array.isArray(data) ? data : []);
  } catch (error) {
    showToast(error.message || 'Imeshindikana kupata Admin list', 'error');
  } finally {
    setIsLoadingAdmins(false);
  }
};

const handleAddAdmin = async (e) => {
  e.preventDefault();

  if (!isOwner) return;

  try {
    if (!adminForm.full_name.trim() || !adminForm.email.trim() || !adminForm.password) {
      showToast('Jina, email na password vinahitajika', 'error');
      return;
    }

    if (!isStrongPassword(adminForm.password)) {
      showToast('Password haijakidhi masharti ya usalama', 'error');
      return;
    }

    await createAdmin({
      ...adminForm,
      full_name: adminForm.full_name.trim(),
      email: adminForm.email.trim().toLowerCase(),
    });

    await handleLoadAdmins();

    setAdminForm({
      full_name: '',
      email: '',
      phone: '',
      address: '',
      password: '',
    });

    setIsAdminModalOpen(false);
    showToast('Admin account imetengenezwa successfully!', 'success');
  } catch (error) {
    showToast(error.message || 'Imeshindikana kutengeneza Admin', 'error');
  }
};


const handleSuspendAdmin = async (id) => {
  if (!window.confirm("Una uhakika unataka kumsimamisha Admin huyu?")) return;

  try {
    await suspendAdmin(id);
    await handleLoadAdmins();
    showToast("Admin amesimamishwa kikamilifu.", "success");
  } catch (error) {
    showToast(error.message || "Imeshindikana kusimamisha Admin.", "error");
  }
};

const handleActivateAdmin = async (id) => {
  if (!window.confirm("Unataka kumruhusu tena Admin huyu?")) return;

  try {
    await activateAdmin(id);
    await handleLoadAdmins();
    showToast("Admin ameruhusiwa tena.", "success");
  } catch (error) {
    showToast(error.message || "Imeshindikana ku-activate Admin.", "error");
  }
};

const handleDeleteAdmin = async (id) => {
  if (!window.confirm("Una uhakika unataka kumfuta Admin huyu? Hatua hii haiwezi kutenduliwa.")) return;

  try {
    await deleteAdmin(id);
    await handleLoadAdmins();
    showToast("Admin ameondolewa kikamilifu.", "success");
  } catch (error) {
    showToast(error.message || "Imeshindikana kufuta Admin.", "error");
  }
};

// DELETE DELIVERY STAFF
// ===============================

const handleDeleteDelivery = async (id) => {
  const confirmed = window.confirm(
    "Una uhakika unataka kufuta Delivery Staff huyu?"
  );

  if (!confirmed) return;

  try {
    await deleteDeliveryStaff(id);

    await refreshDeliveryStaff();

    showToast(
      "Delivery account imefutwa successfully!",
      "success"
    );
  } catch (error) {
    console.error("DELETE DELIVERY ERROR:", error);

    showToast(
      error.message ||
        "Imeshindikana kufuta Delivery account",
      "error"
    );
  }
};

const handleLoadCustomers = async () => {
  setActiveTab('customers');
  setIsLoadingCustomers(true);
  try {
    setCustomers(await getCustomers());
  } catch (error) {
    showToast(error.message || 'Imeshindikana kupata wateja.', 'error');
  } finally {
    setIsLoadingCustomers(false);
  }
};

const handleDeleteCustomer = async (customer) => {
  if (!customer.has_received_order || customer.has_active_orders) return;
  if (!window.confirm(`Ondoa akaunti ya ${customer.full_name} (${customer.email})? Historia ya oda zilizokamilika itabaki.`)) {
    return;
  }

  try {
    await deleteCustomer(customer.id);
    setCustomers((previous) => previous.filter((item) => item.id !== customer.id));
    showToast('Akaunti ya mteja imeondolewa.', 'success');
  } catch (error) {
    showToast(error.message || 'Imeshindikana kuondoa akaunti ya mteja.', 'error');
    await handleLoadCustomers();
  }
};

  // ===============================
  // DELETE MENU
  // ===============================

  const handleDeleteMenu = async (
    id
  ) => {

    const confirmed =
      window.confirm(
        'Una uhakika unataka kufuta bidhaa hii?'
      );

    if (!confirmed) return;

    try {

      await deleteMenuItem(id);

      showToast(
        'Product imefutwa successfully!',
        'success'
      );

    } catch (error) {

      console.error(error);

      showToast(
        error.message ||
          'Imeshindikana kufuta product',
        'error'
      );
    }
  };


  // ===============================
  // TOGGLE STOCK
  // ===============================

  const handleToggleStock = async (
    id
  ) => {

    try {

      await toggleStock(id);

      showToast(
        'Stock status imebadilishwa',
        'success'
      );

    } catch (error) {

      console.error(error);

      showToast(
        error.message ||
          'Imeshindikana kubadilisha stock',
        'error'
      );
    }
  };


  // ===============================
  // OPEN ADD MENU
  // ===============================

  const handleOpenAddMenu = () => {

    setEditingMenuItem(null);

    setMenuForm({
      name: '',
      description: '',
      price: '',
      category: 'Foods',
      image:
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
      prepTime: '15-20 min',
      inStock: true,
      availableUntil: '',
      availabilityNoteOption: 'available',
      availabilityMessage: '',
    });

    setIsMenuModalOpen(true);
  };


  // ===============================
  // OPEN EDIT MENU
  // ===============================

  const handleOpenEditMenu = (
    item
  ) => {

    setEditingMenuItem(item);

    setMenuForm({
      name: item.name || '',
      description:
        item.description || '',
      price: item.price || '',
      category:
        item.category || 'Foods',
      image: item.image || '',
      prepTime:
        item.prepTime ||
        '15-20 min',
      inStock:
        item.inStock ?? true,
      availableUntil:
        item.availableUntil
          ? new Date(item.availableUntil).toISOString().slice(0, 16)
          : '',
      availabilityNoteOption:
        item.availabilityMessage === 'Inapatikana sasa'
          ? 'available'
          : item.availabilityMessage === 'Haipatikani sasa'
            ? 'unavailable'
            : item.availabilityMessage
              ? 'custom'
              : item.inStock
                ? 'available'
                : 'unavailable',
      availabilityMessage:
        item.availabilityMessage || '',
    });

    setIsMenuModalOpen(true);
  };


  // ===============================
  // SAVE MENU
  // ===============================

  const handleSaveMenu = async (
    e
  ) => {

    e.preventDefault();

    try {

      if (
        !menuForm.name ||
        !menuForm.price
      ) {
        showToast(
          'Jina na price vinahitajika',
          'error'
        );
        return;
      }


      const productData = {
        name:
          menuForm.name,

        description:
          menuForm.description,

        price:
          Number(menuForm.price),

        category:
          menuForm.category,

        image:
          menuForm.image,

        prepTime:
          menuForm.prepTime,

        inStock:
          menuForm.inStock,

        availableUntil:
          menuForm.availableUntil || null,

        availabilityMessage:
          menuForm.availabilityMessage || '',
      };


      if (editingMenuItem) {

        await updateMenuItem(
          editingMenuItem.id,
          productData
        );

        showToast(
          'Product imeupdate successfully!',
          'success'
        );

      } else {

        await addMenuItem(
          productData
        );

        showToast(
          'Product imeongezwa successfully!',
          'success'
        );
      }


      setIsMenuModalOpen(false);

      setEditingMenuItem(null);

    } catch (error) {

      console.error(error);

      showToast(
        error.message ||
          'Imeshindikana kuhifadhi product',
        'error'
      );
    }
  };


  // ===============================
  // ASSIGN ORDER
  // ===============================

  const handleAssignOrder = async (
    orderId
  ) => {

    if (!selectedStaffId) {

      showToast(
        'Chagua Delivery Staff kwanza',
        'error'
      );

      return;
    }

    try {
      await assignOrderToStaff(
        orderId,
        selectedStaffId
      );
      showToast(
        'Order imepewa Delivery Staff',
        'success'
      );
      setSelectedOrder(null);
    } catch (error) {
      showToast(error.message || 'Imeshindikana kumpa oda delivery staff', 'error');
    }
  };

  const handleConfirmPayment = async (orderId) => {
    const order = orders.find((item) => item.id === orderId) || selectedOrder;
    const confirmationMessage = order?.paymentMethod === 'Lipa Baadaye (Cash on Delivery)'
      ? 'Thibitisha kuwa umepokea cash ya oda hii kutoka kwa mteja?'
      : 'Je, umethibitisha kwenye wallet kuwa muamala huu na kiasi cha oda vimepokelewa?';
    if (!window.confirm(confirmationMessage)) {
      return;
    }
    try {
      const updated = await confirmOrderPayment(orderId);
      setSelectedOrder(updated);
      showToast('Malipo yamethibitishwa kikamilifu.', 'success');
    } catch (error) {
      showToast(error.message || 'Imeshindikana kuthibitisha malipo.', 'error');
    }
  };

  const handleRejectPayment = async (orderId) => {
    const confirmed = window.confirm(
      'Unakataa malipo haya? Oda hii haitaruhusiwa kuandaliwa au kupelekwa.'
    );
    if (!confirmed) return;

    try {
      const updated = await rejectOrderPayment(orderId);
      setSelectedOrder(updated);
      showToast('Malipo ya oda yamekataliwa.', 'success');
    } catch (error) {
      showToast(error.message || 'Imeshindikana kukataa malipo.', 'error');
    }
  };

  const handleDeleteReceivedOrder = async (order) => {
    if (order.status !== 'Received') return;
    if (!window.confirm(`Futa oda ${order.id} ya ${order.customerName}? Kitendo hiki hakiwezi kutenduliwa.`)) {
      return;
    }

    try {
      await deleteOrder(order.id);
      setSelectedOrder(null);
      showToast('Oda iliyopokelewa imefutwa.', 'success');
    } catch (error) {
      showToast(error.message || 'Imeshindikana kufuta oda.', 'error');
    }
  };


  // ===============================
  // FILTER PRODUCTS
  // ===============================

  const filteredMenuItems =
    menuItems.filter((item) =>
      item.name
        .toLowerCase()
        .includes(
          searchQuery.toLowerCase()
        )
    );


  // ===============================
  // FILTER ORDERS
  // ===============================

  const filteredOrders =
    orders.filter((order) => {

      const search =
        searchQuery.toLowerCase();

      return (
        String(order.id)
          .toLowerCase()
          .includes(search) ||
        String(order.customerName)
          .toLowerCase()
          .includes(search)
      );
    });


  // ===============================
  // DASHBOARD METRICS
  // ===============================

  const totalProducts =
    menuItems.length;

  const totalOrders =
    orders.length;

  const totalCustomers =
    new Set(
      orders.map(
        (order) =>
          order.customerName
      )
    ).size;

  const totalDeliveryStaff =
    deliveryStaff.length;


  // ===============================
  // SALES AND ORDER ANALYTICS
  // ===============================

  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(), now.getMonth(), now.getDate()
  );

  const startOfWeek = new Date(startOfToday);
  const dayOfWeek = (startOfWeek.getDay() + 6) % 7;
  startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

  const startOfMonth = new Date(
    now.getFullYear(), now.getMonth(), 1
  );

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === 'Paid'
  );

  const getSales = (startDate) =>
    paidOrders.reduce((total, order) => {
      const orderDate = new Date(order.createdAt);

      return orderDate >= startDate && orderDate <= now
        ? total + Number(order.total || 0)
        : total;
    }, 0);

  const todaySales = getSales(startOfToday);
  const weeklySales = getSales(startOfWeek);
  const monthlySales = getSales(startOfMonth);

  const orderStatusCounts = [
    { label: 'Pending', count: orders.filter(o => o.status === 'Pending').length },
    { label: 'Preparing', count: orders.filter(o => o.status === 'Preparing').length },
    { label: 'Out for Delivery', count: orders.filter(o => o.status === 'Out for Delivery').length },
    { label: 'Delivered', count: orders.filter(o => o.status === 'Delivered').length },
    { label: 'Received', count: orders.filter(o => o.status === 'Received').length },
    { label: 'Cancelled', count: orders.filter(o => o.status === 'Cancelled').length },
  ];

  const formatSales = (amount) =>
    `TZS ${Number(amount).toLocaleString('en-US')}`;

  // ===============================
  // RENDER
  // ===============================

  return (
    <div className="flex min-h-screen bg-[#0B1020] text-gray-100">


      {/* HOLLAND RESTAURANT SIDEBAR */}
      <aside className="sticky top-0 flex h-screen w-20 shrink-0 flex-col border-r border-slate-800 bg-[#10172A] px-2 py-5 lg:w-64 lg:px-4">
        <div className="mb-8 flex flex-col items-center gap-3 border-b border-slate-800 pb-6 lg:flex-row lg:px-2">
          <RestaurantLogo className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="hidden min-w-0 lg:block">
            <h2 className="truncate text-sm font-bold text-white">Holland Restaurant</h2>
            <p className="text-xs text-slate-400">{tx('Mfumo wa Usimamizi', 'Management System')}</p>
          </div>
        </div>

        <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:block">
          Main Menu
        </p>

        <nav className="flex flex-1 flex-col gap-2">
          {[
            { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
            { id: 'orders', label: 'Orders', Icon: ClipboardList },
            { id: 'menu', label: 'Menu Management', Icon: Utensils },
            { id: 'delivery', label: 'Delivery Staff', Icon: Bike },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              title={label}
              className={`flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors lg:justify-start ${
                activeTab === id
                  ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white shadow-lg shadow-purple-950/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="hidden lg:inline">{label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={handleLoadCustomers}
            title="Customers"
            className={`flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors lg:justify-start ${
              activeTab === 'customers'
                ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users size={20} />
            <span className="hidden lg:inline">{tx('Wateja', 'Customers')}</span>
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('admins');
                handleLoadAdmins();
              }}
              title="Admin Management"
              className={`flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors lg:justify-start ${
                activeTab === 'admins'
                  ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ShieldCheck size={20} />
              <span className="hidden lg:inline">{tx('Usimamizi wa Wasimamizi', 'Admin Management')}</span>
            </button>
          )}
        </nav>

        <div className="border-t border-slate-800 pt-4">
          <div className="mb-4 hidden rounded-xl bg-[#1A2440] p-3 lg:block">
            <p className="truncate text-sm font-semibold text-white">
              {currentUser?.full_name || currentUser?.name || 'Administrator'}
            </p>
            <p className="mt-1 text-xs text-purple-300">
              {isOwner ? 'Owner Admin' : 'Administrator'}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-orange-400 transition-colors hover:bg-orange-500/10 lg:justify-start"
          >
            <LogOut size={20} />
            <span className="hidden lg:inline">{tx("Toka", "Sign Out")}</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-6">

      {/* TOAST */}

      {toast && (
        <div
          className={`fixed top-5 right-5 z-[100] rounded-lg px-5 py-3 text-white shadow-lg ${
            toast.type === 'error'
              ? 'bg-red-600'
              : 'bg-green-600'
          }`}
        >
          {toast.message}
        </div>
      )}


      {/* HEADER */}

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div className="flex items-center gap-3">
          <RestaurantLogo className="w-14 h-14 border border-amber-200 shadow-sm" />
          <div>
            <h1 className="text-2xl font-bold text-white">
              Admin Dashboard
            </h1>

            <p className="text-sm text-slate-400">
              Holland Restaurant Management
            </p>
          </div>
        </div>


        <div className="flex items-center gap-3">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
              className="rounded-lg border border-slate-700 bg-[#151D33] py-2 pl-10 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-purple-500"
            />

          </div>

        </div>

      </div>


      {/* TABS */}

      <div className="hidden">

        <button
          onClick={() =>
            setActiveTab(
              'dashboard'
            )
          }
          className={`rounded-lg px-4 py-2 ${
            activeTab ===
            'dashboard'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
              : 'border border-slate-700 bg-[#151D33] text-slate-300 hover:bg-[#202B46]'
          }`}
        >
          Dashboard
        </button>


        <button
          onClick={() =>
            setActiveTab('orders')
          }
          className={`rounded-lg px-4 py-2 ${
            activeTab === 'orders'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
              : 'border border-slate-700 bg-[#151D33] text-slate-300 hover:bg-[#202B46]'
          }`}
        >
          Orders
        </button>


        <button
          onClick={() =>
            setActiveTab('menu')
          }
          className={`rounded-lg px-4 py-2 ${
            activeTab === 'menu'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
              : 'border border-slate-700 bg-[#151D33] text-slate-300 hover:bg-[#202B46]'
          }`}
        >
          Menu
        </button>


        <button
          onClick={() =>
            setActiveTab(
              'delivery'
            )
          }
          className={`rounded-lg px-4 py-2 ${
            activeTab ===
            'delivery'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
              : 'border border-slate-700 bg-[#151D33] text-slate-300 hover:bg-[#202B46]'
          }`}
        >
          Delivery Staff
        </button>

        <button
          onClick={handleLoadCustomers}
          className={`rounded-lg px-4 py-2 ${
            activeTab === 'customers'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
              : 'border border-slate-700 bg-[#151D33] text-slate-300 hover:bg-[#202B46]'
          }`}
        >
          Customers
        </button>

        {isOwner && (
          <button
            onClick={() => {
              setActiveTab('admins');
              handleLoadAdmins();
            }}
            className={`rounded-lg px-4 py-2 ${
              activeTab === 'admins'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
                : 'border border-slate-700 bg-[#151D33] text-slate-300 hover:bg-[#202B46]'
            }`}
          >
            Admins
          </button>
        )}

      </div>


      {/* DASHBOARD */}

      {activeTab ===
        'dashboard' && (

        <div className="space-y-6">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-[#172B4D] to-[#111C33] p-5 text-white shadow-lg shadow-blue-950/20">

              <div className="mb-3 flex items-center justify-between">

                <Package
                  size={24}
                />

              </div>

              <p className="text-sm text-slate-400">
                Total Products
              </p>

              <h2 className="text-2xl font-bold">
                {totalProducts}
              </h2>

            </div>


            <div className="rounded-xl border border-purple-500/20 bg-gradient-to-br from-[#30205A] to-[#17152F] p-5 text-white shadow-lg shadow-purple-950/20">

              <div className="mb-3 flex items-center justify-between">

                <ShoppingBag
                  size={24}
                />

              </div>

              <p className="text-sm text-slate-400">
                Total Orders
              </p>

              <h2 className="text-2xl font-bold">
                {totalOrders}
              </h2>

            </div>


            <div className="rounded-xl border border-emerald-500/20 bg-gradient-to-br from-[#123D3A] to-[#102A30] p-5 text-white shadow-lg shadow-emerald-950/20">

              <div className="mb-3 flex items-center justify-between">

                <Users
                  size={24}
                />

              </div>

              <p className="text-sm text-slate-400">
                Customers
              </p>

              <h2 className="text-2xl font-bold">
                {totalCustomers}
              </h2>

            </div>


            <div className="rounded-xl border border-orange-500/20 bg-gradient-to-br from-[#51301F] to-[#2B1C20] p-5 text-white shadow-lg shadow-orange-950/20">

              <div className="mb-3 flex items-center justify-between">

                <Truck
                  size={24}
                />

              </div>

              <p className="text-sm text-slate-400">
                Delivery Staff
              </p>

              <h2 className="text-2xl font-bold">
                {totalDeliveryStaff}
              </h2>

            </div>

          </div>


          {/* SALES OVERVIEW */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">{tx('Muhtasari wa Mauzo', 'Sales Overview')}</h2>
              <p className="text-sm text-slate-400">{tx('Mapato kutoka oda zilizolipiwa', 'Revenue from paid orders')}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { label: "Today's Sales", value: todaySales, color: 'border-orange-500/30', accent: 'text-orange-400' },
                { label: "This Week", value: weeklySales, color: 'border-purple-500/30', accent: 'text-purple-400' },
                { label: "This Month", value: monthlySales, color: 'border-emerald-500/30', accent: 'text-emerald-400' },
              ].map((item) => (
                <div key={item.label} className={`rounded-xl border ${item.color} bg-[#151D33] p-5 shadow-lg`}>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <CircleDollarSign size={22} className={item.accent} />
                  </div>
                  <p className="text-2xl font-bold text-white">{formatSales(item.value)}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-700 bg-[#151D33] p-5">
              <h3 className="mb-5 font-semibold text-white">{tx('Ulinganisho wa Mauzo', 'Sales Comparison')}</h3>
              <div className="flex h-48 items-end justify-around gap-6 border-b border-slate-700 px-4">
                {[
                  { label: 'Today', value: todaySales },
                  { label: 'This Week', value: weeklySales },
                  { label: 'This Month', value: monthlySales },
                ].map((item) => {
                  const maximum = Math.max(todaySales, weeklySales, monthlySales, 1);
                  const height = Math.max((item.value / maximum) * 100, 3);
                  return (
                    <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-xs text-slate-300">{formatSales(item.value)}</span>
                      <div className="w-full max-w-20 rounded-t-lg bg-gradient-to-t from-orange-600 to-amber-400" style={{ height: `${height}%` }} />
                      <span className="pb-2 text-xs text-slate-400">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ORDER STATUS CHART */}
          <section className="rounded-xl border border-slate-700 bg-[#151D33] p-5">
            <h2 className="mb-5 text-xl font-bold text-white">{tx('Muhtasari wa Hali za Oda', 'Order Status Overview')}</h2>
            <div className="space-y-4">
              {orderStatusCounts.map((item) => {
                const maximum = Math.max(...orderStatusCounts.map(status => status.count), 1);
                const percentage = (item.count / maximum) * 100;
                return (
                  <div key={item.label}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-300">{item.label}</span>
                      <span className="text-sm font-semibold text-white">{item.count}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-gradient-to-r from-purple-600 to-orange-400" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="rounded-xl border border-slate-700 bg-[#151D33] p-5 text-white shadow-lg shadow-black/20">

            <h2 className="mb-4 text-lg font-bold">
              Recent Orders
            </h2>

            <div className="space-y-3">

              {orders
                .slice(0, 5)
                .map((order) => (

                  <div
                    key={order.id}
                    className="flex flex-col gap-2 rounded-lg border border-slate-700 bg-[#10182B] p-4 md:flex-row md:items-center md:justify-between"
                  >

                    <div>

                      <p className="font-semibold">
                        {order.id}
                      </p>

                      <p className="text-sm text-slate-400">
                        {order.customerName}
                      </p>

                    </div>

                    <div className="flex items-center gap-3">

                      <span className="font-semibold">
                        TZS{' '}
                        {Number(
                          order.total || 0
                        ).toLocaleString()}
                      </span>

                      <span className="rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-200">
                        {order.status}
                      </span>
                      <span className={`rounded-full px-3 py-1 text-xs ${
                        order.paymentStatus === 'Paid'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : order.paymentStatus === 'Rejected'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {order.paymentStatus}
                      </span>

                    </div>

                  </div>

                ))}

            </div>

          </div>

        </div>
      )}


      {/* ORDERS */}

      {activeTab ===
        'orders' && (

        <div className="rounded-xl bg-white p-5 shadow-sm">

          <div className="mb-5 flex items-center justify-between">

            <h2 className="text-xl font-bold">
              Orders
            </h2>

          </div>


          <div className="space-y-4">

            {filteredOrders.map(
              (order) => (

                <div
                  key={order.id}
                  className="rounded-xl border p-4"
                >

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div>

                      <p className="font-bold">
                        {order.id}
                      </p>

                      <p className="text-sm text-gray-600">
                        {order.customerName}
                      </p>

                      <p className="text-sm text-slate-400">
                        {order.customerPhone}
                      </p>

                    </div>


                    <div className="flex items-center gap-3">

                      <span className="font-bold">
                        TZS{' '}
                        {Number(
                          order.total || 0
                        ).toLocaleString()}
                      </span>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs">
                        {order.status}
                      </span>

                      <span className={`rounded-full px-3 py-1 text-xs ${
                        order.paymentStatus === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.paymentStatus === 'Rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-900'
                      }`}>
                        {order.paymentStatus}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          aria-label={`View order ${order.id}`}
                          className="rounded-lg bg-gray-900 p-2 text-white"
                        >
                          <Eye size={18} />
                        </button>
                        {order.status === 'Received' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReceivedOrder(order)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        </div>
      )}


      {/* MENU */}

      {activeTab ===
        'menu' && (

        <div className="rounded-xl bg-white p-5 shadow-sm">

          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

            <h2 className="text-xl font-bold">
              Menu Management
            </h2>

            <button
              onClick={
                handleOpenAddMenu
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white"
            >
              <Plus size={18} />
              Add Product
            </button>

          </div>


          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

            {filteredMenuItems.map(
              (item) => (

                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border bg-white"
                >

                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-48 w-full object-cover"
                  />


                  <div className="p-4">

                    <div className="mb-2 flex items-start justify-between gap-2">

                      <h3 className="font-bold">
                        {item.name}
                      </h3>

                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          item.inStock
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.inStock
                          ? 'In Stock'
                          : 'Out of Stock'}
                      </span>

                    </div>


                    <p className="mb-2 text-sm text-slate-400">
                      {item.description}
                    </p>


                    <p className="mb-4 font-bold">
                      TZS{' '}
                      {Number(
                        item.price
                      ).toLocaleString()}
                    </p>


                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          handleOpenEditMenu(
                            item
                          )
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2"
                      >
                        <Edit
                          size={16}
                        />
                        Edit
                      </button>


                      <button
                        onClick={() =>
                          handleToggleStock(
                            item.id
                          )
                        }
                        className="rounded-lg border px-3 py-2"
                      >
                        {item.inStock
                          ? 'Hide'
                          : 'Show'}
                      </button>


                      <button
                        onClick={() =>
                          handleDeleteMenu(
                            item.id
                          )
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-red-600"
                      >
                        <Trash2
                          size={16}
                        />
                      </button>

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        </div>
      )}


      {/* DELIVERY STAFF */}

      {activeTab ===
        'delivery' && (

        <div className="rounded-xl bg-white p-5 shadow-sm">

          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

            <div>

              <h2 className="text-xl font-bold">
                Delivery Staff
              </h2>

              <p className="text-sm text-slate-400">
                Manage Delivery accounts
              </p>

            </div>


            <button
              onClick={() =>
                setIsDeliveryModalOpen(
                  true
                )
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white"
            >
              <Plus size={18} />
              Add Delivery Staff
            </button>

          </div>


          {deliveryStaff.length ===
          0 ? (

            <div className="rounded-lg border border-dashed p-10 text-center">

              <Truck
                size={40}
                className="mx-auto mb-3 text-gray-400"
              />

              <p className="font-semibold">
                No Delivery Staff
              </p>

              <p className="text-sm text-slate-400">
                Add a Delivery Staff account
                to get started.
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

              {deliveryStaff.map(
                (staff) => (

                  <div
                    key={staff.id}
                    className="rounded-xl border p-4"
                  >

                    <div className="mb-3 flex items-center justify-between">

                      <div>

                        <h3 className="font-bold">
                          {staff.name}
                        </h3>

                        <p className="text-sm text-slate-400">
                          {staff.email}
                        </p>

                      </div>

                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                        {staff.status}
                      </span>

                    </div>


                    <div className="space-y-1 text-sm text-gray-600">

                      <p>
                        Phone:{' '}
                        {staff.phone ||
                          'Not provided'}
                      </p>

                      <p>
                        Address:{' '}
                        {staff.address ||
                          'Not provided'}
                      </p>

                      <div className="mt-4">
                       <button
                          onClick={() => handleDeleteDelivery(staff.id)}
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
                        >
                         <Trash2 size={16} />
                          Delete
                       </button>
                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>
      )}

      {activeTab === 'customers' && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-xl font-bold">{tx('Wateja', 'Customers')}</h2>
            <p className="text-sm text-slate-400">
              Mteja anaweza kuondolewa baada ya kupokea oda na kumaliza oda zote zinazoendelea. Historia ya oda zilizokamilika itabaki.
            </p>
          </div>

          {isLoadingCustomers ? (
            <p className="py-8 text-center text-sm text-slate-400">{tx("Inapakia wateja...", "Loading customers...")}</p>
          ) : customers.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">{tx("Hakuna akaunti za wateja.", "No customer accounts found.")}</p>
          ) : (
            <div className="space-y-3">
              {customers.map((customer) => {
                const canDelete = customer.has_received_order === 1 && customer.has_active_orders === 0;
                return (
                  <div
                    key={customer.id}
                    className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="font-bold">{customer.full_name}</h3>
                      <p className="text-sm text-gray-600">{customer.email}</p>
                      <p className="text-sm text-slate-400">{customer.phone || 'Hakuna namba ya simu'}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {customer.has_active_orders
                          ? 'Ana oda ambayo bado inaendelea.'
                          : customer.has_received_order
                            ? 'Oda imepokelewa; akaunti inaweza kuondolewa.'
                            : 'Akaunti itaondolewa baada ya kupokea oda.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!canDelete}
                      onClick={() => handleDeleteCustomer(customer)}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                      Ondoa mteja
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}



      {/* OWNER ADMIN MANAGEMENT */}

      {activeTab === 'admins' && isOwner && (
        <div className="space-y-6 rounded-xl bg-white p-5 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{tx('Usimamizi wa Wasimamizi', 'Admin Management')}</h2>
              <p className="text-sm text-slate-400">
                Simamia akaunti za wasimamizi wa restaurant.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white hover:bg-gray-700"
            >
              <Plus size={18} />
              Add Admin
            </button>
          </div>

          {isLoadingAdmins ? (
            <p className="py-8 text-center text-gray-500">{tx("Inapakia akaunti za wasimamizi...", "Loading admin accounts...")}</p>
          ) : admins.length === 0 ? (
            <p className="py-8 text-center text-gray-500">{tx("Hakuna akaunti nyingine za wasimamizi.", "No other admin accounts found.")}</p>
          ) : (
            <div className="space-y-3">
              {admins.map((admin) => (
                <div
                  key={admin.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="font-bold">{admin.full_name}</h3>
                    <p className="text-sm text-gray-600">{admin.email}</p>
                    <p className="text-sm text-slate-400">{admin.phone || 'Hakuna namba ya simu'}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      Number(admin.is_owner) === 1
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {Number(admin.is_owner) === 1 ? 'OWNER ADMIN' : 'REGULAR ADMIN'}
                    </span>

                    <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      Number(admin.is_deleted) === 1
                        ? 'bg-gray-200 text-gray-700'
                        : Number(admin.is_active) === 1
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                    }`}>
                      {Number(admin.is_deleted) === 1
                        ? 'DELETED'
                        : Number(admin.is_active) === 1
                          ? 'ACTIVE'
                          : 'SUSPENDED'}
                    </span>

                    {Number(admin.is_owner) !== 1 && Number(admin.is_deleted) !== 1 && (
                      <div className="flex flex-wrap gap-2">
                        {Number(admin.is_active) === 1 ? (
                          <button
                            type="button"
                            onClick={() => handleSuspendAdmin(admin.id)}
                            className="rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-200"
                          >
                            Suspend
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleActivateAdmin(admin.id)}
                            className="rounded-lg bg-green-100 px-3 py-2 text-sm font-semibold text-green-800 hover:bg-green-200"
                          >
                            Activate
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteAdmin(admin.id)}
                          className="rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isOwner && isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-blue-500/30 bg-[#172554] p-6 text-white shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">{tx("Tengeneza Akaunti ya Msimamizi", "Create Admin Account")}</h2>
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(false)}
                className="rounded-lg p-2 text-slate-200 hover:bg-blue-900"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="space-y-4">
              <input
                type="text"
                placeholder="Full name"
                value={adminForm.full_name}
                onChange={(e) => setAdminForm({ ...adminForm, full_name: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] p-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />

              <input
                type="email"
                placeholder="Email address"
                value={adminForm.email}
                onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] p-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />

              <input
                type="tel"
                placeholder="Phone (optional)"
                value={adminForm.phone}
                onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] p-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />

              <input
                type="text"
                placeholder="Address (optional)"
                value={adminForm.address}
                onChange={(e) => setAdminForm({ ...adminForm, address: e.target.value })}
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] p-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />

              <input
                type="password"
                placeholder="Temporary password"
                value={adminForm.password}
                onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                required
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] p-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />

              <p className="text-xs text-slate-300">
                Password lazima iwe na herufi kubwa na ndogo, namba, alama maalum na angalau herufi 8.
              </p>

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Create Admin
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD DELIVERY MODAL */}

      {isDeliveryModalOpen && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-xl border border-blue-500/30 bg-[#172554] p-6 text-white shadow-2xl">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-bold">
                Add Delivery Staff
              </h2>

              <button
                onClick={() =>
                  setIsDeliveryModalOpen(
                    false
                  )
                }
                className="rounded-lg p-2 text-slate-200 hover:bg-blue-900"
              >
                <X size={20} />
              </button>

            </div>


            <form
              onSubmit={
                handleAddDelivery
              }
              className="space-y-4"
            >

              <input
                type="text"
                placeholder="Full Name"
                value={
                  deliveryForm.full_name
                }
                onChange={(e) =>
                  setDeliveryForm(
                    (prev) => ({
                      ...prev,
                      full_name:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] px-4 py-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />


              <input
                type="email"
                placeholder="Email"
                value={
                  deliveryForm.email
                }
                onChange={(e) =>
                  setDeliveryForm(
                    (prev) => ({
                      ...prev,
                      email:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] px-4 py-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />


              <input
                type="text"
                placeholder="Phone"
                value={
                  deliveryForm.phone
                }
                onChange={(e) =>
                  setDeliveryForm(
                    (prev) => ({
                      ...prev,
                      phone:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] px-4 py-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />


              <input
                type="text"
                placeholder="Address"
                value={
                  deliveryForm.address
                }
                onChange={(e) =>
                  setDeliveryForm(
                    (prev) => ({
                      ...prev,
                      address:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] px-4 py-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />


              <input
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                value={
                  deliveryForm.password
                }
                onChange={(e) =>
                  setDeliveryForm(
                    (prev) => ({
                      ...prev,
                      password:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border border-slate-600 bg-[#1e293b] px-4 py-3 text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="text-xs text-slate-300">
                Angalau herufi 8, herufi kubwa na ndogo, namba na alama maalum.
              </p>


              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Create Delivery Account
              </button>

            </form>

          </div>

        </div>

      )}


      {/* MENU MODAL */}

      {isMenuModalOpen && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-bold">

                {editingMenuItem
                  ? 'Edit Product'
                  : 'Add Product'}

              </h2>

              <button
                onClick={() =>
                  setIsMenuModalOpen(
                    false
                  )
                }
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>

            </div>


            <form
              onSubmit={
                handleSaveMenu
              }
              className="space-y-4"
            >

              <input
                type="text"
                placeholder="Product Name"
                value={
                  menuForm.name
                }
                onChange={(e) =>
                  setMenuForm(
                    (prev) => ({
                      ...prev,
                      name:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none"
              />


              <textarea
                placeholder="Description"
                value={
                  menuForm.description
                }
                onChange={(e) =>
                  setMenuForm(
                    (prev) => ({
                      ...prev,
                      description:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none"
                rows="3"
              />


              <input
                type="number"
                placeholder="Price"
                value={
                  menuForm.price
                }
                onChange={(e) =>
                  setMenuForm(
                    (prev) => ({
                      ...prev,
                      price:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none"
              />


              <select
                value={
                  menuForm.category
                }
                onChange={(e) =>
                  setMenuForm(
                    (prev) => ({
                      ...prev,
                      category:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none"
              >
                <option value="Foods">
                  Foods
                </option>

                <option value="Drinks">
                  Drinks
                </option>

                <option value="Snacks">
                  Snacks
                </option>

              </select>


              <input
                type="text"
                placeholder="Image URL"
                value={
                  menuForm.image
                }
                onChange={(e) =>
                  setMenuForm(
                    (prev) => ({
                      ...prev,
                      image:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none"
              />


              <input
                type="text"
                placeholder="Preparation Time"
                value={
                  menuForm.prepTime
                }
                onChange={(e) =>
                  setMenuForm(
                    (prev) => ({
                      ...prev,
                      prepTime:
                        e.target.value,
                    })
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none"
              />


              <label className="flex items-center gap-3">

                <input
                  type="checkbox"
                  checked={
                    menuForm.inStock
                  }
                  onChange={(e) => {
                    const inStock = e.target.checked;
                    setMenuForm((prev) => ({
                      ...prev,
                      inStock,
                      ...(prev.availabilityNoteOption !== 'custom' && {
                        availabilityNoteOption: inStock ? 'available' : 'unavailable',
                        availabilityMessage: inStock
                          ? 'Inapatikana sasa'
                          : 'Haipatikani sasa',
                      }),
                    }));
                  }}
                />

                <span>
                  In Stock
                </span>

              </label>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">{tx('Tarehe na muda wa upatikanaji', 'Availability date/time')}</label>
                <input
                  type="datetime-local"
                  value={menuForm.availableUntil}
                  onChange={(e) =>
                    setMenuForm((prev) => ({
                      ...prev,
                      availableUntil: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border px-4 py-3 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">{tx('Taarifa ya upatikanaji', 'Availability note')}</label>
                <select
                  value={menuForm.availabilityNoteOption}
                  onChange={(e) => {
                    const option = e.target.value;
                    setMenuForm((prev) => ({
                      ...prev,
                      availabilityNoteOption: option,
                      inStock: option === 'available'
                        ? true
                        : option === 'unavailable'
                          ? false
                          : prev.inStock,
                      availabilityMessage: option === 'available'
                        ? 'Inapatikana sasa'
                        : option === 'unavailable'
                          ? 'Haipatikani sasa'
                          : prev.availabilityMessage === 'Inapatikana sasa' ||
                              prev.availabilityMessage === 'Haipatikani sasa'
                            ? ''
                            : prev.availabilityMessage,
                    }));
                  }}
                  className="w-full rounded-lg border px-4 py-3 outline-none"
                >
                  <option value="available">{tx("Inapatikana sasa", "Available now")}</option>
                  <option value="unavailable">{tx("Haipatikani sasa", "Unavailable now")}</option>
                  <option value="custom">{tx("Andika taarifa mwenyewe", "Write a custom note")}</option>
                </select>
                {menuForm.availabilityNoteOption === 'custom' && (
                  <input
                    type="text"
                    placeholder="Andika taarifa kwa mteja"
                    value={menuForm.availabilityMessage}
                    onChange={(e) =>
                      setMenuForm((prev) => ({
                        ...prev,
                        availabilityMessage: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border px-4 py-3 outline-none"
                  />
                )}
              </div>


              <button
                type="submit"
                className="w-full rounded-lg bg-gray-900 px-4 py-3 font-semibold text-white"
              >
                {editingMenuItem
                  ? 'Update Product'
                  : 'Add Product'}
              </button>

            </form>

          </div>

        </div>

      )}


      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-bold">
                Order Details
              </h2>

              <button
                onClick={() =>
                  setSelectedOrder(
                    null
                  )
                }
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>

            </div>


            <div className="space-y-3">

              <p>
                <strong>
                  Order:
                </strong>{' '}
                {selectedOrder.id}
              </p>

              <p>
                <strong>
                  Customer:
                </strong>{' '}
                {
                  selectedOrder.customerName
                }
              </p>

              <p>
                <strong>
                  Phone:
                </strong>{' '}
                {
                  selectedOrder.customerPhone
                }
              </p>

              <p>
                <strong>
                  Address:
                </strong>{' '}
                {
                  selectedOrder.customerAddress
                }
              </p>

              <p>
                <strong>
                  Status:
                </strong>{' '}
                {
                  selectedOrder.status
                }
              </p>

              <p>
                <strong>
                  Total:
                </strong>{' '}
                TZS{' '}
                {Number(
                  selectedOrder.total ||
                    0
                ).toLocaleString()}
              </p>

              <p>
                <strong>{tx('Malipo:', 'Payment:')}</strong>{' '}
                {selectedOrder.paymentMethod} — {selectedOrder.paymentStatus}
              </p>

              {selectedOrder.paymentReference && (
                <p>
                  <strong>{tx('Namba ya muamala wa fedha ya simu:', 'Mobile money Transaction ID:')}</strong>{' '}
                  {selectedOrder.paymentReference}
                </p>
              )}

              {['Pending Verification', 'Pending (Cash)'].includes(selectedOrder.paymentStatus) && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmPayment(selectedOrder.id)}
                    className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800"
                  >
                    Thibitisha malipo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectPayment(selectedOrder.id)}
                    className="w-full rounded-lg border border-red-300 bg-white px-4 py-3 font-semibold text-red-700 hover:bg-red-50"
                  >
                    Kataa malipo
                  </button>
                </div>
              )}

              <div className="border-t pt-4">

                <h3 className="mb-3 font-bold">
                  Assign Delivery Staff
                </h3>


                <select
                  value={
                    selectedStaffId
                  }
                  onChange={(e) =>
                    setSelectedStaffId(
                      e.target.value
                    )
                  }
                  className="mb-3 w-full rounded-lg border px-4 py-3"
                >

                  <option value="">
                    Select Delivery Staff
                  </option>

                  {deliveryStaff.map(
                    (staff) => (

                      <option
                        key={staff.id}
                        value={staff.id}
                      >
                        {staff.name}
                      </option>

                    )
                  )}

                </select>


                <button
                  disabled={selectedOrder.paymentStatus !== 'Paid'}
                  onClick={() =>
                    handleAssignOrder(
                      selectedOrder.id
                    )
                  }
                  className="w-full rounded-lg bg-gray-900 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Assign Order
                </button>
                {selectedOrder.paymentStatus !== 'Paid' && (
                  <p className="mt-2 text-center text-xs text-amber-800">
                    Thibitisha malipo kwanza kabla ya ku-assign oda.
                  </p>
                )}

              </div>

            </div>

          </div>

        </div>

      )}

      </main>
    </div>
  );
};

export default AdminDashboard;