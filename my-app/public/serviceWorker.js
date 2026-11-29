self.addEventListener("fetch", (event) => {
  console.log("Service worker fetch:", event.request.url);
});
