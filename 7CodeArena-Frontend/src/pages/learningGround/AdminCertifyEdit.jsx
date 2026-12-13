import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import CertifyTrackForm from '../../components/learningGround/certify/CertifyTrackForm';
import { mapTrackToForm } from '../../components/learningGround/certify/certifyFormHelpers';
import axiosClient from '../../utils/axiosClient';

const AdminCertifyEdit = () => {
  const { trackId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState(null);

  useEffect(() => {
    let active = true;
    const loadTrack = async () => {
      try {
        const { data } = await axiosClient.get(`/certify/admin/tracks/${trackId}`);
        if (active && data.track) {
          setInitialValues(mapTrackToForm(data.track));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load track');
        navigate('/admin/certify/update', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTrack();
    return () => {
      active = false;
    };
  }, [trackId, navigate]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await axiosClient.put(`/certify/admin/tracks/${trackId}`, payload);
      toast.success('Certification track updated successfully!');
      navigate('/admin/certify/update');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Failed to update track');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminCertifyLayout
      title="Edit Certification Track"
      subtitle="Update exam settings, passing percentage, or question selection"
      backTo="/admin/certify/update"
      backLabel="Back to Update List"
    >
      {loading || !initialValues ? (
        <div className="text-gray-300 text-sm">Loading track details...</div>
      ) : (
        <CertifyTrackForm
          initialValues={initialValues}
          submitLabel="Update Track"
          submitting={submitting}
          onSubmit={handleUpdate}
        />
      )}
    </AdminCertifyLayout>
  );
};

export default AdminCertifyEdit;
