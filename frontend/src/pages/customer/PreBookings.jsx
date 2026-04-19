import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { getStatusColor } from '../../utils/helpers';
import { Clock, Package, PawPrint, CheckCircle, XCircle, Calendar, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import Input from '../../components/common/Input';

// Format currency as LKR
const formatCurrencyLKR = (amount) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
  }).format(amount || 0);
};

const PreBookings = () => {
  const [preBookings, setPreBookings] = useState([]);
  const [pets, setPets] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [itemType, setItemType] = useState('pet');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');
  const location = useLocation();

  useEffect(() => {
    loadPreBookings();
    loadPets();
    loadProducts();

    // Check if we arrived here with a specific item to pre-book
    if (location.state?.itemType && location.state?.itemId) {
      setItemType(location.state.itemType);
      const idToSelect = String(location.state.itemId);
      setSelectedItemId(idToSelect);
      setShowForm(true);
      
      // Clear navigation state to prevent re-opening on refresh
      const timeoutId = setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [location.state]);

  const loadPreBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/pre-bookings');
      setPreBookings(response.data.data || []);
    } catch (error) {
      console.error('Error loading pre-bookings:', error);
      setPreBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPets = async () => {
    try {
      const response = await api.get('/pets');
      setPets(response.data.data || []);
    } catch (error) {
      console.error('Error loading pets:', error);
      setPets([]);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      item_type: formData.get('itemType'),
      item_id: parseInt(formData.get('itemId')),
      quantity: parseInt(formData.get('quantity')) || 1,
      notes: formData.get('notes'),
    };

    try {
      const response = await api.post('/pre-bookings', data);
      if (response.data.success) {
        toast.success('Pre-booking request submitted');
        setShowForm(false);
        loadPreBookings();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    }
  };

  const handleCancel = async (preBookingId) => {
    try {
      setCancelLoading(true);
      await api.delete(`/pre-bookings/${preBookingId}`);
      toast.success('Pre-booking cancelled');
      loadPreBookings();
    } catch (error) {
      toast.error('Failed to cancel pre-booking');
    } finally {
      setCancelLoading(false);
      setCancelTarget(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'fulfilled':
        return CheckCircle;
      case 'pending':
        return Clock;
      case 'cancelled':
        return XCircle;
      default:
        return Clock;
    }
  };

  const getItemIcon = (type) => {
    return type === 'pet' ? PawPrint : Package;
  };

  const getSelectedItem = () => {
    const list = itemType === 'pet' ? pets : products;
    return list.find(item => String(item[`${itemType}_id`]) === String(selectedItemId));
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <div className="page-shell">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center shadow-sm">
            <Clock className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">My Pre-Bookings</h2>
            <p className="text-sm text-slate-500 font-medium">Track your requests for unavailable items</p>
          </div>
        </div>

        {preBookings.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={Clock}
              title="No pre-booking requests"
              message="Visit our shop to pre-book items that are currently unavailable."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {preBookings.map((preBooking) => {
              const StatusIcon = getStatusIcon(preBooking.status);
              const ItemIcon = getItemIcon(preBooking.item_type);
              return (
                <div key={preBooking.pre_booking_id} className="card hover:shadow-xl transition-all duration-300 border-l-4 border-l-indigo-500">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`h-16 w-16 rounded-xl bg-gradient-to-br ${preBooking.item_type === 'pet' ? 'from-rose-500 to-rose-600' : 'from-blue-500 to-blue-600'
                      } flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <ItemIcon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <h3 className="font-bold text-lg text-slate-900">
                          Pre-Booking #{preBooking.pre_booking_id}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1 ${getStatusColor(preBooking.status)}`}>
                          <StatusIcon className="w-3 h-3" />
                          {preBooking.status}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-600">
                          <ShoppingBag className="w-4 h-4 text-slate-400" />
                          <span className="font-semibold">Item:</span> {preBooking.item_name}
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-slate-600">
                            <Package className="w-4 h-4 text-slate-400" />
                            <span className="font-semibold">Quantity:</span> {preBooking.quantity}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-lg">
                            <Calendar className="w-3 h-3" />
                            {formatDate(preBooking.created_at)}
                          </div>
                        </div>
                        {preBooking.notes && (
                          <div className="mt-2 p-2 bg-slate-50 rounded-lg text-xs text-slate-500 italic border-l-2 border-slate-200">
                            "{preBooking.notes}"
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {preBooking.status === 'pending' && (
                    <div className="pt-4 border-t border-slate-100">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setCancelTarget(preBooking)}
                        className="w-full"
                      >
                        <XCircle className="w-4 h-4 inline mr-1" />
                        Cancel Request
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pre-Booking Form Modal */}
        <Modal
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          title="Submit Pre-Booking Request"
          size="lg"
        >
          {getSelectedItem() ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <input type="hidden" name="itemType" value={itemType} />
              <input type="hidden" name="itemId" value={selectedItemId} />

              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100/50">
                <div className="flex items-center gap-4">
                  <div className={`h-16 w-16 rounded-xl bg-gradient-to-br ${itemType === 'pet' ? 'from-rose-500 to-rose-600' : 'from-blue-500 to-blue-600'} flex items-center justify-center shadow-lg`}>
                    {itemType === 'pet' ? <PawPrint className="text-white w-8 h-8" /> : <Package className="text-white w-8 h-8" />}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-slate-900">{getSelectedItem().name}</h4>
                    <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">{itemType}</p>
                    <p className="font-black text-slate-700 mt-1">{formatCurrencyLKR(getSelectedItem().price)}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <Input
                  label="Quantity Requested"
                  type="number"
                  name="quantity"
                  defaultValue={1}
                  min={1}
                  required
                />
                
                <div className="w-full">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes / Special Requests
                  </label>
                  <textarea
                    name="notes"
                    placeholder="Tell us about your specific requirements..."
                    className="input-field min-h-[100px] py-3 shadow-none border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <Button type="submit" className="flex-1 !bg-slate-800 hover:!bg-slate-900">
                  <CheckCircle className="w-4 h-4 inline mr-2" />
                  Submit Request
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500">
              <Loading />
              <p className="mt-4 font-semibold">Loading item details...</p>
            </div>
          )}
        </Modal>

        {/* Cancel confirmation dialog */}
        <ConfirmDialog
          isOpen={!!cancelTarget}
          title="Cancel pre-booking"
          message={
            cancelTarget
              ? `Are you sure you want to cancel pre-booking #${cancelTarget.pre_booking_id}?`
              : ''
          }
          confirmLabel="Yes, cancel"
          confirmVariant="danger"
          loading={cancelLoading}
          onCancel={() => {
            if (cancelLoading) return;
            setCancelTarget(null);
          }}
          onConfirm={() => cancelTarget && handleCancel(cancelTarget.pre_booking_id)}
        />
      </div>
    </Layout>
  );
};

export default PreBookings;
