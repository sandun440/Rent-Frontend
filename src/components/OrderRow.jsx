export default function OrderRow({ order, onStatusChange, onCancel }) {
  const { _id, name, userEmail, bicyclenumber, rentalType, startTime, endTime, totalCost, status } = order;

  const statusStyles = {
    active:    "bg-amber-50  dark:bg-amber-500/10  text-amber-700  dark:text-amber-400  border-amber-200  dark:border-amber-500/30",
    completed: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30",
    cancelled: "bg-red-50    dark:bg-red-500/10    text-red-700    dark:text-red-400    border-red-200    dark:border-red-500/30",
    pending:   "bg-slate-100 dark:bg-slate-800     text-slate-700  dark:text-slate-300  border-slate-200  dark:border-slate-700",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-slate-900/50 hover:border-emerald-300 dark:hover:border-emerald-500/30 transition-all">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="space-y-1 text-sm">
          <p className="text-slate-900 dark:text-white">
            <span className="font-bold text-slate-500 dark:text-slate-400">User: </span>{name}
            <span className="text-slate-400 dark:text-slate-500 ml-1">({userEmail})</span>
          </p>
          <p className="text-slate-900 dark:text-white">
            <span className="font-bold text-slate-500 dark:text-slate-400">Vehicle #: </span>{bicyclenumber}
          </p>
          <p className="text-slate-900 dark:text-white">
            <span className="font-bold text-slate-500 dark:text-slate-400">Rental: </span>
            <span className="uppercase text-xs font-black tracking-wider">{rentalType}</span>
          </p>
          <p className="text-slate-900 dark:text-white">
            <span className="font-bold text-slate-500 dark:text-slate-400">Start: </span>
            {new Date(startTime).toLocaleString()}
          </p>
          {endTime && (
            <p className="text-slate-900 dark:text-white">
              <span className="font-bold text-slate-500 dark:text-slate-400">End: </span>
              {new Date(endTime).toLocaleString()}
            </p>
          )}
          <p className="text-slate-900 dark:text-white font-bold">
            <span className="text-slate-500 dark:text-slate-400 font-bold">Cost: </span>LKR {totalCost}
          </p>
        </div>

        <div className="flex flex-col gap-2 items-end shrink-0">
          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${statusStyles[status] || statusStyles.pending}`}>
            {status}
          </span>

          {status === "active" && (
            <>
              <button
                onClick={() => onStatusChange(_id, "completed")}
                className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-1.5 rounded-xl text-xs font-bold transition-all"
              >
                Complete
              </button>
              <button
                onClick={() => onCancel(_id)}
                className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 border border-red-200 dark:border-red-500/30 px-4 py-1.5 rounded-xl text-xs font-bold transition-all"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}