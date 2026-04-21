import React, {
  useEffect,
  useState,
  isValidElement,
  cloneElement,
} from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "../assets/icons";
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  FloatingFocusManager,
  type Placement,
} from "@floating-ui/react";

type ProfileMenuWrapperProps = {
  children: React.ReactElement;
  menuPosition?: Placement;
  activeRole?: string;
  onRoleChange?: (role: string) => void;
};

export default function ProfileMenuWrapper({
  children,
  menuPosition = "bottom-start",
  activeRole: externalActiveRole,
  onRoleChange,
}: ProfileMenuWrapperProps) {
  const [open, setOpen] = useState(false);
  const [pendingRole, setPendingRole] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [internalActiveRole, setInternalActiveRole] = useState(
    () => localStorage.getItem("activeRole") ?? "Empleado",
  );
  const activeRole = externalActiveRole ?? internalActiveRole;
  const navigate = useNavigate();

  useEffect(() => {
    if (externalActiveRole) {
      setInternalActiveRole(externalActiveRole);
      localStorage.setItem("activeRole", externalActiveRole);
    }
  }, [externalActiveRole]);

  const VerifyPassword = async (password: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (password === "password123") {
          resolve();
        } else {
          reject(new Error("Contraseña incorrecta"));
        }
      }, 1000);
    });
  };

  const user = {
    nombres: "Juan Pérez",
    institutional_email: "juan.perez@correo.uady.mx",
    roles: ["Empleado", "Coordinador", "Administrador"],
  };

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: menuPosition,
    whileElementsMounted: autoUpdate,
    middleware: [offset(6), flip(), shift({ padding: 8 })],
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "menu" });

  const closeModal = () => {
    setPendingRole(null);
    setPassword("");
    setIsPasswordVisible(false);
    setError("");
  };

  const handleRoleSelect = (r: string) => {
    if (r === activeRole) {
      setOpen(false);
      return;
    }

    setPendingRole(r); // guarda el rol pendiente y abre el modal
    setPassword("");
    setIsPasswordVisible(false);
    setError("");
    setOpen(false); // cierra el menú flotante
  };

  const handleConfirm = async () => {
    if (!pendingRole || !password.trim()) return;

    setLoading(true);
    setError("");
    try {
      await VerifyPassword(password);
      localStorage.setItem("activeRole", pendingRole);
      if (onRoleChange) {
        onRoleChange(pendingRole);
      } else {
        setInternalActiveRole(pendingRole);
      }
      closeModal();
    } catch (apiError: unknown) {
      const apiMessage =
        (
          apiError as {
            response?: { data?: { message?: string } };
          }
        )?.response?.data?.message || "No se pudo validar la contraseña.";
      setError(apiMessage);
    } finally {
      setLoading(false);
    }
  };

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const roles: string[] = user?.roles ?? [];

  const trigger = isValidElement(children)
    ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ref: refs.setReference,
        ...getReferenceProps(
          (children as React.ReactElement<Record<string, unknown>>).props,
        ),
        "aria-label":
          (children as React.ReactElement<{ "aria-label"?: string }>).props[
            "aria-label"
          ] ?? "Abrir menú de perfil",
      })
    : children;

  return (
    <>
      {trigger}
      {open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              {...getFloatingProps()}
              className="w-44 rounded-lg border border-gray-200 bg-white shadow-lg p-1 z-50"
            >
              <RoleSubmenu
                roles={roles}
                activeRole={activeRole ?? null}
                onSelectRole={handleRoleSelect}
              />

              <button
                onClick={() => {
                  navigate("/login");
                }}
                className="w-full px-3 py-2 text-sm text-left text-red-600 hover:bg-red-50 rounded-md"
                role="menuitem"
              >
                Cerrar sesión
              </button>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
      {pendingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 w-80 flex flex-col gap-4">
            <div>
              <p className="text-sm font-bold text-gray-900">
                Confirmar cambio de rol
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Ingresa tu contraseña para cambiar al rol{" "}
                <span className="font-medium text-gray-700">{pendingRole}</span>
              </p>
            </div>

            <div className="relative">
              <input
                key={pendingRole ?? "password"}
                type={isPasswordVisible ? "text" : "password"}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
                className="w-full px-3 py-2 pr-10 text-sm border border-gray-200 rounded-lg text-black
                   focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                name={`role-password-${pendingRole ?? "confirm"}`}
                autoCorrect="off"
              />
              <button
                type="button"
                onClick={() => setIsPasswordVisible((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800"
                aria-label={
                  isPasswordVisible
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
              >
                {isPasswordVisible ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}

            <div className="flex gap-2 justify-end">
              <button
                onClick={closeModal}
                className="px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                disabled={!password || loading}
                className="px-3 py-1.5 text-sm font-medium bg-[#0f3057] text-white rounded-lg
                     hover:bg-[#164273] disabled:opacity-50 transition-colors"
              >
                {loading ? "Verificando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function RoleSubmenu({
  roles,
  activeRole,
  onSelectRole,
}: {
  roles: string[];
  activeRole: string | null;
  onSelectRole: (role: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "right-start",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset({ mainAxis: 8, alignmentAxis: -4 }),
      flip(),
      shift({ padding: 8 }),
    ],
  });

  const click = useClick(context, { toggle: true });
  const dismiss = useDismiss(context, { outsidePress: false });
  const role = useRole(context, { role: "menu" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  return (
    <div className="relative">
      <button
        ref={refs.setReference}
        {...getReferenceProps()}
        className="w-full px-3 py-2 text-sm text-left text-primary hover:bg-gray-100 rounded-md flex items-center justify-between"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span>Cambiar Rol</span>
        <span className="text-gray-400">{">"}</span>
      </button>

      {open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              {...getFloatingProps()}
              className="w-44 rounded-lg border border-gray-200 bg-white shadow-lg p-1 z-50"
            >
              {roles.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500">Sin roles</div>
              ) : (
                roles.map((r) => {
                  const isActive = activeRole === r;
                  return (
                    <button
                      key={r}
                      onClick={() => {
                        onSelectRole(r); // ✅ rol clickeado
                        setOpen(false); // cierra submenu
                      }}
                      className={`w-full px-3 py-2 text-sm text-left rounded-md hover:bg-gray-100 flex items-center justify-between ${
                        isActive ? "bg-gray-50 font-medium" : "text-primary"
                      }`}
                      role="menuitem"
                    >
                      <span>{r}</span>
                      {isActive && <span className="text-gray-400">✓</span>}
                    </button>
                  );
                })
              )}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </div>
  );
}
