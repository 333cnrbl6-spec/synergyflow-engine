import { Link, Outlet } from "@tanstack/react-router";
import { NAV } from "@/lib/workbench";
import ActingRoleProvider from "@/components/workbench/ActingRole";
import RoleSwitcher from "@/components/workbench/RoleSwitcher";

export default function Shell() {
  return (
    <ActingRoleProvider>
      <div className="min-h-screen bg-[#f4f3ef]">
        <div className="mx-auto flex w-full max-w-[1560px] flex-col lg:flex-row">
          <aside className="border-b border-[#e0dfd9] bg-[#f7f6f2] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[276px] lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
            <div className="border-b border-[#e0dfd9] px-5 py-5 lg:border-b-0 lg:px-6 lg:pb-2 lg:pt-8">
              <Link to="/" className="block">
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#86868b]">SynergyFlow</span>
                <span className="mt-1.5 block font-display text-[19px] leading-[1.15] text-[#17181a]">
                  Evidence &amp; Verification Engine
                </span>
                <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.13em] text-[#a8a79f]">
                  SF-SPINE-001 · v0.1 · prototype
                </span>
              </Link>
            </div>

            <nav className="flex gap-1 overflow-x-auto border-b border-[#e0dfd9] px-2 py-2 lg:mt-5 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:border-b-0 lg:px-3">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  className="flex shrink-0 items-center gap-2.5 rounded-[3px] px-3 py-2 text-[12.5px] text-[#55565a] transition-colors hover:bg-[#eeece6] hover:text-[#17181a]"
                  activeProps={{ className: "bg-white text-[#17181a] shadow-[inset_0_0_0_1px_#e0dfd9]" }}
                >
                  <span className="font-mono text-[9px] text-[#b3b2aa]">{item.index}</span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="mt-auto hidden px-4 py-6 lg:block">
              <RoleSwitcher />
            </div>
          </aside>

          <main className="min-w-0 flex-1 px-5 pb-20 pt-7 sm:px-8 lg:px-12 lg:py-12">
            <div className="mb-7 lg:hidden">
              <RoleSwitcher compact />
            </div>
            <Outlet />
          </main>
        </div>
      </div>
    </ActingRoleProvider>
  );
}