function PageContainer({ children, className = "", maxWidth = "max-w-[1240px]" }) {
  return (
    <div className={`mx-auto w-full ${maxWidth} p-3.5 sm:p-5 lg:p-6 ${className}`}>
      {children}
    </div>
  );
}

export default PageContainer;
