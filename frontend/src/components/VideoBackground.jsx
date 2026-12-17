function VideoBackground() {
  return (
    <div className="video-bg">
      <video
        className="video-bg__media"
        autoPlay
        muted
        loop
        playsInline
      >
        <source src="/58444-488804243_medium.mp4" type="video/mp4" />
      </video>
      <div className="video-bg__overlay" />
    </div>
  );
}

export default VideoBackground;