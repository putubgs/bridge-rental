export default function DashboardLoading() {
  return (
    <div className="flex h-full min-h-[70vh] w-full items-center justify-center bg-[#F9F9F9]">
      <div
        className="h-12 w-12 animate-spin rounded-full border-4 border-[#E6E6E6] border-t-[#5E8EFF]"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}
