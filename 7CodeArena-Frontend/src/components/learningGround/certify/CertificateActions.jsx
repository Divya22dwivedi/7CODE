import { useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import { Download, FileImage, Link2, Linkedin } from 'lucide-react';

const CertificateActions = ({ certificate, certRef }) => {
  const [exporting, setExporting] = useState(false);

  if (!certificate) return null;

  const verifyUrl =
    certificate.verificationUrl ||
    `${window.location.origin}/certify/verify/${certificate.certificateId}`;

  const handleDownloadPng = async () => {
    if (!certRef?.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(certRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `${certificate.certificateId}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Certificate PNG downloaded');
    } catch (err) {
      console.error('PNG export failed:', err);
      toast.error('Failed to export certificate PNG');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!certRef?.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(certRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(dataUrl, 'PNG', 8, 8, pageWidth - 16, pageHeight - 16);
      pdf.save(`${certificate.certificateId}.pdf`);
      toast.success('Certificate PDF downloaded');
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error('Failed to export certificate PDF');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      toast.success('Verification link copied!');
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleAddToLinkedIn = () => {
    const issued = certificate.issuedAt ? new Date(certificate.issuedAt) : new Date();
    const params = new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: `${certificate.trackTitle} — 7CodeArena`,
      organizationName: '7CodeArena',
      issueYear: String(issued.getFullYear()),
      issueMonth: String(issued.getMonth() + 1),
      certUrl: verifyUrl,
      certId: certificate.certificateId,
    });
    window.open(`https://www.linkedin.com/profile/add?${params.toString()}`, '_blank');
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={exporting}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0e4890] hover:bg-[#0b3a75] disabled:opacity-50 text-white text-sm font-bold transition-colors cursor-pointer"
      >
        <Download size={16} /> Download PDF
      </button>

      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={exporting}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 text-gray-800 text-sm font-bold transition-colors cursor-pointer"
      >
        <FileImage size={16} /> Download PNG
      </button>

      <button
        type="button"
        onClick={handleAddToLinkedIn}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0a66c2] hover:bg-[#004182] text-white text-sm font-bold transition-colors cursor-pointer"
      >
        <Linkedin size={16} /> Add to LinkedIn
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors cursor-pointer"
      >
        <Link2 size={16} /> Copy Verify Link
      </button>
    </div>
  );
};

export default CertificateActions;
