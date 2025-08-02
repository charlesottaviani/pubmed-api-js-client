function clearResultsInfo() {
    document.getElementById("resultsCount").innerHTML = "";
    document.getElementById("results").innerHTML = "";
}

function startPersonalizedSearch() {
    last_name = document.getElementById("inputLastName").value;
    first_name = document.getElementById("inputFirstName").value;
    authorName = last_name + "," + first_name;
    getAuthorInfo(authorName);
}

function getAuthorInfo(authorName) {
    clearResultsInfo();
    var oReq = new XMLHttpRequest();
    oReq.onload = processAuthorInfo;
    var url = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=1000&term="+authorName;
	oReq.open("get", url, true);
	oReq.send();
}

async function processAuthorInfo() {
    //console.log("Requete effectuée avec succès.");
    var info = JSON.parse(this.responseText);
    var resultsCountText = info.esearchresult.count+" publications trouvées pour "+info.esearchresult.translationset[0].from;
    var ETA = info.esearchresult.count;
    var ETAsec = ETA%60;
    var ETAmin = (ETA-ETAsec)/60;
    if(ETAmin>1) {
        var resultsCountTextETA = "<br>Temps de chargement de l'entièreté des résultats estimé : "+ETAmin+" minutes et "+ETAsec+" secondes";
    } else if(ETAmin==1) {
        var resultsCountTextETA = "<br>Temps de chargement de l'entièreté des résultats estimé : "+ETAmin+" minute et "+ETAsec+" secondes";
    } else {
        var resultsCountTextETA = "<br>Temps de chargement de l'entièreté des résultats estimé : "+ETAsec+" secondes";
    };
    document.getElementById("resultsCount").innerHTML = resultsCountText+resultsCountTextETA;
    for (i=0; i<info.esearchresult.idlist.length; i++) {
        getArticleInfos(info.esearchresult.idlist[i]);
        await sleep(400);
    };
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getArticleInfos(id) {
    var oReq = new XMLHttpRequest();
    oReq.onload = showArticleInfos;
    var url = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=" + id;
    oReq.open("get", url, true);
    oReq.send();
}

function showArticleInfos() {
    var artInfo = JSON.parse(this.responseText);
    var artID = JSON.parse(artInfo.result.uids)
    var title = artInfo.result[artID].title;
    var date = artInfo.result[artID].pubdate;
    //console.log(title);
    //console.log("Date de publication : "+date);
    var container = document.createElement("div");
    container.setAttribute("id", artID);
    document.getElementById("results").appendChild(container);
    var selectContainer = document.getElementById(artID);
    var showTitle = document.createElement("p");
    showTitle.innerHTML = '<a href="https://pubmed.ncbi.nlm.nih.gov/'+artID+'" target="_blank">'+title+"</a><br>Date de publication : "+date
    selectContainer.appendChild(showTitle);
}
