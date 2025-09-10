import { Link, useLocation } from "wouter";
import { Train, FlaskConical, TrendingUp, History, Settings } from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Train, label: "Live Dashboard" },
    { path: "/simulation", icon: FlaskConical, label: "What-If Simulation" },
    { path: "/performance", icon: TrendingUp, label: "Performance" },
    { path: "/audit", icon: History, label: "Audit & History" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Train className="text-primary-foreground text-lg" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Railway Control</h2>
            <p className="text-sm text-muted-foreground">Section A-7</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <button
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                    data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </button>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
            <span className="text-secondary-foreground text-sm font-medium">JC</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">John Controller</p>
            <p className="text-xs text-muted-foreground">Shift: 06:00-14:00</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
