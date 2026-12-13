import { useState } from 'react';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import CertifyTrackForm from '../../components/learningGround/certify/CertifyTrackForm';
import { INITIAL_TRACK_FORM } from '../../components/learningGround/certify/certifyFormHelpers';
import axiosClient from '../../utils/axiosClient';

const AdminCertifyCreate = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const { data } = await axiosClient.post('/certify/admin/tracks', payload);
      toast.success('Certification track created! Now add questions to this track.');
      navigate(`/admin/certify/tracks/${data.track._id}/questions`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Failed to create track');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminCertifyLayout
      title="Create Certification Track"
      subtitle="Configure a new Role or Skill assessment and preview how students see it"
    >
      <CertifyTrackForm
        initialValues={INITIAL_TRACK_FORM}
        submitLabel="Create Track"
        submitting={submitting}
        onSubmit={handleCreate}
      />
    </AdminCertifyLayout>
  );
};

export default AdminCertifyCreate;
