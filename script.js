document.addEventListener("DOMContentLoaded", function () {

    const searchButton = document.getElementById("search-button");
    const usernameInput = document.getElementById("input-text");
    const statsContainer = document.querySelector(".stats-container");
    const easyProgessCircle = document.querySelector(".easy-progess");
    const mediumProgessCircle = document.querySelector(".medium-progess");
    const hardProgessCircle = document.querySelector(".hard-progess");
    const easyLabel = document.getElementById("easy-label");
    const mediumLabel = document.getElementById("medium-label");
    const hardLabel = document.getElementById("hard-label");
    const cardStatsContainer = document.querySelector(".stats-card");

    function validateUsername(username) {
        if (username.trim() === "") {
            alert("Username should not be empty");
            return false;
        }
        const regex = /^[a-zA-Z0-9_-]{1,15}$/;
        const isMatching = regex.test(username);
        if (!isMatching) {
            alert("Invalid Username");
        }
        return isMatching;
    }

    async function fetchUserDetails(username) {
        // const url = 'https://leetcode-stats-api.herokuapp.com/${username}';
        try {
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;
            statsContainer.style.setProperty("display", "none")

            // const response = await fetch(url);
            const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
        const targetUrl = 'https://leetcode.com/graphql/';
            const myHeader = new Headers();
            myHeader.append("content-type", "application/json");

            const graphql = JSON.stringify({
                query:`query userSessionProgress($username: String!) {
                    allQuestionsCount {
                        difficulty
                        count
                    }
                    matchedUser(username: $username) {
                        submitStats {
                            acSubmissionNum {
                                difficulty
                                count
                                submissions
                            }
                            totalSubmissionNum  {
                                difficulty
                                count
                                submissions
                            } 
                        } 
                    } 
                }
            `, 
            variables: { username: username}
            })
            const requestOptions = {
                method: "POST",
                headers: myHeader,
                body: graphql,
                redirect: "follow"
            };

            const response = await fetch(proxyUrl + targetUrl, requestOptions);
            if (!response.ok) {
                throw new Error("Unable to fetch details");
            }
            const parsedData = await response.json();
            console.log("Fetched data: ", parsedData);

            displayUserData(parsedData);
        }
        catch(error) {
            statsContainer.innerHTML = '<p> NO Data Found </p>'
        }
        finally {
            searchButton.textContent = "Search";
            searchButton.disabled = false;
        }
    }

    function updateProgress(solved, total, label, circle){
        const progressDegree = (solved/total)*100;
        circle.style.setProperty("--progress-percent",`${progressDegree}%`);
        label.textContent = `${solved}/${total}`;

    }
    function displayUserData(parsedData){
        statsContainer.style.display = "block";
        
        const totalQuestion = parsedData.data.allQuestionsCount[0].count;
        const totalEasyQuestion = parsedData.data.allQuestionsCount[1].count;
        const totalMediumQuestion = parsedData.data.allQuestionsCount[2].count;
        const totalHardQuestion = parsedData.data.allQuestionsCount[3].count;

        const solvedTotalQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
        const solvedTotalEasyQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
        const solvedTotalMediumQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
        const solvedTotalHardQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;

        updateProgress(solvedTotalEasyQues, totalEasyQuestion, easyLabel,easyProgessCircle);
        updateProgress(solvedTotalMediumQues, totalMediumQuestion, mediumLabel,mediumProgessCircle);
        updateProgress(solvedTotalHardQues, totalHardQuestion, hardLabel,hardProgessCircle);
        

        const cardData = [
            {label: "Total Submission", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions},
            {label: "Total Easy Submission", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions},
            {label: "Total Medium Submission", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions},
            {label: "Total Hard Submission", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions},
        ];

        cardStatsContainer.innerHTML = cardData.map(
           data => 
            `<div class = "card">
            <h4>${data.label}</h4>
            <p>${data.value}</p>
            </div>` 
        ).join("")
    }

    searchButton.addEventListener('click', function () {
        const username = usernameInput.value;
        console.log(username);
        if (validateUsername(username)) {
            fetchUserDetails(username);
        }
    })

})