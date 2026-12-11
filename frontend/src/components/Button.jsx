const Button = ({ buttonText, onClick, disabled = false, className = "" }) => {
    return (
        <button
            disabled={disabled}
            className={`shrink-0 whitespace-nowrap bg-red-600 hover:bg-red-700 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold text-white rounded-md flex items-center justify-center px-4 py-2 transition-colors cursor-pointer ${className}`}
            onClick={onClick}
        >
            {buttonText}
        </button>
    );
};

export default Button;
