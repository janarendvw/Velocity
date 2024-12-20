type Props = {};

function Container({}: Props) {
  return (
    <div className="w-56 h-20 bg-blue-600 relative rounded-t-xl text-white flex flex-col group">
      <div className="w-full h-full flex justify-evenly gap-1.5 px-2 py-2 flex-1">
        {Array(6)
          .fill(0)
          .map(() => containerSpile())}
      </div>
    </div>
  );

  function containerSpile() {
    return (
      <div className="w-full h-full bg-blue-700 border-[3px] border-blue-500 rounded-lg" />
    );
  }
}

export default Container;
