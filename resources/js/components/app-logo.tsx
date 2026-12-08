export default function AppLogo() {
    return (
        <div className="flex flex-1 items-center justify-center">
            <img
                src="/media/logo-sgs.png"
                alt="Sabatani Global Solusindo"
                className="h-9 w-auto max-w-[9.5rem] object-contain group-data-[collapsible=icon]:hidden"
            />
            <img
                src="/media/icon-sgs.png"
                alt="Sabatani"
                className="hidden size-8 object-contain group-data-[collapsible=icon]:block"
            />
        </div>
    );
}
