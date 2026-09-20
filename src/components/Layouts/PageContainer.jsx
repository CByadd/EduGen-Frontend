function PageContainer({ children, className = "", maxWidth = "max-w-[1280px]" }) {
  return (
    <div className={`mx-auto w-full ${maxWidth} p-4 sm:p-6 lg:p-8 ${className}`}>
      {children}
    </div>
  );
}

export default PageContainer;
