let likes = 0;
let liked = false;

const likeBtn = document.getElementById("likeBtn");
const likeCount = document.getElementById("likeCount");
const commentBtn = document.getElementById("commentBtn");
const commentText = document.getElementById("commentText");

likeBtn.addEventListener("click", function() {
    if (liked === false) {
        likes = likes + 1;
        liked = true;
        likeBtn.style.background = "#ffdddd";
    } else {
        likes = likes - 1;
        liked = false;
        likeBtn.style.background = "#f5f5f5";
    }
    likeCount.textContent = likes;
});

commentBtn.addEventListener("click", function() {
    commentText.classList.toggle("hidden");
});