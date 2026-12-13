import { ShieldCheck, ShieldAlert } from 'lucide-react';

const CertificateTemplate = ({ certificate, certRef }) => {
  if (!certificate) return null;

  const issuedDate = certificate.issuedAt
    ? new Date(certificate.issuedAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const isRevoked = certificate.status === 'REVOKED';

  return (
    <div className="w-full overflow-x-auto py-2">
      <div
        ref={certRef}
        style={{
          width: '900px',
          minHeight: '600px',
          margin: '0 auto',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 60%, #eff6ff 100%)',
          border: '10px solid #0e4890',
          borderRadius: '16px',
          padding: '44px 52px',
          position: 'relative',
          color: '#0f172a',
          fontFamily: 'Georgia, Cambria, "Times New Roman", serif',
          boxShadow: '0 20px 50px rgba(14, 72, 144, 0.14)',
        }}
      >
        {/* Inner Gold Accent Frame */}
        <div
          style={{
            position: 'absolute',
            inset: '12px',
            border: '2px solid #d4af37',
            borderRadius: '10px',
            pointerEvents: 'none',
          }}
        />

        {/* Revoked Stamp if applicable */}
        {isRevoked && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(-18deg)',
              border: '6px solid #dc2626',
              color: '#dc2626',
              fontSize: '56px',
              fontWeight: 900,
              padding: '8px 32px',
              letterSpacing: '6px',
              opacity: 0.25,
              pointerEvents: 'none',
              fontFamily: 'sans-serif',
            }}
          >
            REVOKED
          </div>
        )}

        {/* Header Brand Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '28px',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="/7CodeArenaLogo.webp"
              alt="7CodeArena"
              crossOrigin="anonymous"
              style={{ width: '48px', height: '48px', objectFit: 'contain' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: 'sans-serif',
                  fontSize: '20px',
                  fontWeight: 800,
                  color: '#0e4890',
                  letterSpacing: '-0.3px',
                }}
              >
                7CodeArena
              </div>
              <div
                style={{
                  fontFamily: 'sans-serif',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#64748b',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                }}
              >
                Verified Skill Assessment
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: isRevoked ? '#fee2e2' : '#ecfdf5',
              color: isRevoked ? '#b91c1c' : '#047857',
              padding: '6px 14px',
              borderRadius: '9999px',
              fontFamily: 'sans-serif',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            {isRevoked ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
            {isRevoked ? 'REVOKED' : 'VERIFIED'}
          </div>
        </div>

        {/* Main Title */}
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <div
            style={{
              fontFamily: 'sans-serif',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '4px',
              textTransform: 'uppercase',
              color: '#b45309',
              marginBottom: '10px',
            }}
          >
            Certificate of Accomplishment
          </div>

          <p
            style={{
              fontFamily: 'sans-serif',
              fontSize: '15px',
              color: '#475569',
              margin: '0 0 12px 0',
            }}
          >
            This is proudly presented to
          </p>

          <div
            style={{
              fontSize: '42px',
              fontWeight: 700,
              color: '#0f172a',
              margin: '6px 0 8px 0',
              borderBottom: '2px solid #cbd5e1',
              display: 'inline-block',
              padding: '0 28px 6px 28px',
            }}
          >
            {certificate.recipientName}
          </div>

          <p
            style={{
              fontFamily: 'sans-serif',
              fontSize: '15px',
              color: '#475569',
              margin: '18px 0 8px 0',
            }}
          >
            for successfully clearing the standardized assessment for
          </p>

          <div
            style={{
              fontFamily: 'sans-serif',
              fontSize: '28px',
              fontWeight: 800,
              color: '#0e4890',
              marginBottom: '14px',
            }}
          >
            {certificate.trackTitle}
          </div>

          {/* Meta badges */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '34px',
              fontFamily: 'sans-serif',
            }}
          >
            <span
              style={{
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              Score: {certificate.scorePercentage}%
            </span>
            {certificate.level && (
              <span
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                Level: {certificate.level}
              </span>
            )}
            {(certificate.skillsCovered || []).slice(0, 4).map((skill, idx) => (
              <span
                key={idx}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  color: '#475569',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Signature & ID */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: '18px',
            borderTop: '1px solid #e2e8f0',
            fontFamily: 'sans-serif',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>
              Issued On
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
              {issuedDate}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'Georgia, serif',
                fontStyle: 'italic',
                fontSize: '20px',
                fontWeight: 700,
                color: '#0e4890',
              }}
            >
              7CodeArena Team
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', borderTop: '1px solid #94a3b8', paddingTop: '3px' }}>
              Authorized Signatory
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>
              Certificate ID
            </div>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 700,
                fontFamily: 'monospace',
                color: '#0f172a',
              }}
            >
              {certificate.certificateId}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplate;
