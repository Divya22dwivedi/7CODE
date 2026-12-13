import useGameStore from "../../zustandstore/useGameStore";

export default function ExperienceBar() {
    // 1. Destructure with default values to prevent "undefined" errors
    const { 
        experience = 0, 
        xpToNextLevel = 15, 
        level = 1 
    } = useGameStore();

    // 2. Prevent division by zero
    const progressPercent = xpToNextLevel > 0 
        ? Math.min((experience / xpToNextLevel) * 100, 100) 
        : 0;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                <span style={{ color: '#facc15', fontWeight: 'bold' }}>LVL {level}</span>
                <span style={{ color: '#888' }}>{experience} / {xpToNextLevel} XP</span>
            </div>
            
            {/* The Outer Pipe */}
            <div style={{ 
                width: '100%', 
                height: 8, 
                background: '#1a1a1a', 
                borderRadius: 10, 
                border: '1px solid #333',
                overflow: 'hidden' 
            }}>
                {/* The Filling Gradient */}
                <div style={{ 
                    width: `${progressPercent}%`, 
                    height: '100%', 
                    background: 'linear-gradient(90deg, #00b8a3, #00ffcc)',
                    transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)' 
                }} />
            </div>
        </div>
    );
}