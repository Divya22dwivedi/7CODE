import { motion } from 'framer-motion';

export const CategoryCard = ({ title, icon: Icon, color, onClick, description }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02, translateY: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#16161a] p-6 transition-all hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]"
    >
      <div className={`absolute top-0 right-0 -mr-4 -mt-4 h-24 w-24 rounded-full blur-3xl opacity-20 ${color}`} />
      
      <div className="relative z-10">
        <div className={`mb-4 inline-block rounded-lg p-3 bg-white/5 ${color.replace('bg-', 'text-')}`}>
          <Icon size={28} />
        </div>
        <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">{title}</h3>
        <p className="mt-2 text-sm text-gray-400 leading-relaxed">{description}</p>
        
        <div className="mt-6 flex items-center text-xs font-mono font-bold tracking-tighter text-cyan-500">
          ENTER_ARENA <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
        </div>
      </div>
    </motion.div>
  );
};