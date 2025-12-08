export const loadingContent = () => {
    return `
        <div id="contentLoading">
            <div class="loaderB"></div>
        </div>
    `;
}




export const showLoader = () => {
        const loaderContent = document.getElementById("loadingContainer");
        if(loaderContent)    {
        loaderContent?.classList.remove("hide")

        }
}


export const hideLoader = () => {
    const loaderContent = document.getElementById("loadingContainer");
    if(loaderContent)    {
    loaderContent?.classList.add("hide")

    }
}