const AdminDashboardPage = () => (
  <main className="min-h-screen bg-[#08080c] px-4 py-8 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Admin Dashboard
      </h1>
      <section
        aria-label="Admin dashboard status"
        className="mt-8 rounded-2xl border border-white/10 bg-[#111117] p-5 sm:p-6"
      >
        <h2 className="text-base font-semibold text-white">
          Admin tools are not available yet
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-400">
          User, company, and payment management pages have not been implemented
          in this app. They are intentionally omitted from the dashboard
          navigation until they are available.
        </p>
      </section>
    </div>
  </main>
)

export default AdminDashboardPage
