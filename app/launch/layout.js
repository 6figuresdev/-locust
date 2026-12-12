import Sidebar from "../Sidebar";
export default function LaunchLayout({ children }) { return <div className="shell"><Sidebar /><main>{children}</main></div>; }
