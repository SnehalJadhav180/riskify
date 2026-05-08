export default function ReportsPage() {
  return (
    <div className="
    min-h-screen
    p-10
    bg-[#f6f7fb]
    ">

      <div className="
      max-w-7xl
      mx-auto
      ">

        <div className="
        rounded-[40px]
        overflow-hidden
        relative
        p-12
        text-white
        bg-gradient-to-r
        from-[#6C63FF]
        via-[#9D7BFF]
        to-[#FF8A00]
        ">

          <div className="
          absolute inset-0
          opacity-[0.08]
          bg-[radial-gradient(circle,white_1px,transparent_1px)]
          bg-[size:18px_18px]
          " />

          <div className="relative z-10">

            <p className="
            uppercase
            tracking-[0.2em]
            text-white/70
            text-sm
            mb-4
            ">
              REPORTS CENTER
            </p>

            <h1 className="
            text-[64px]
            leading-[0.95]
            font-extrabold
            tracking-[-0.08em]
            max-w-4xl
            ">
              AI Risk Reports
            </h1>

            <p className="
            mt-6
            text-xl
            text-white/80
            max-w-2xl
            ">
              View fraud intelligence, customer scoring,
              risk analytics, anomaly detection and ML insights.
            </p>

          </div>

        </div>

        <div className="
        mt-8
        grid lg:grid-cols-3 gap-6
        ">

          {[
            'Fraud Detection Report',
            'Transaction Risk Report',
            'Customer Risk Heatmap',
            'AI Prediction Summary',
            'Anomaly Detection Report',
            'Country Risk Analysis'
          ].map((item, i) => (

            <div
              key={i}
              className="
              bg-white/70
              backdrop-blur-xl
              rounded-[32px]
              border border-white/50
              p-7
              shadow-[0_10px_40px_rgba(15,23,42,0.08)]
              "
            >

              <div className="
              w-14 h-14
              rounded-2xl
              bg-gradient-to-br
              from-[#6C63FF]
              to-[#9D7BFF]
              flex items-center justify-center
              text-white text-2xl
              mb-6
              ">
                📊
              </div>

              <h2 className="
              text-2xl
              font-extrabold
              tracking-[-0.05em]
              text-slate-900
              mb-3
              ">
                {item}
              </h2>

              <p className="
              text-slate-500
              leading-relaxed
              ">
                AI-generated analytics and predictive intelligence
                for fraud and risk management.
              </p>

              <button className="
              mt-6
              h-12
              px-6
              rounded-2xl
              bg-gradient-to-r
              from-[#6C63FF]
              to-[#9D7BFF]
              text-white
              font-semibold
              shadow-lg
              ">
                Open Report
              </button>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}