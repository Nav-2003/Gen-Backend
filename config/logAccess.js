import getJenkinsPipelineScript from "./xmlParser.js";


function extractHost(jenkinsUrl) {
    const url = new URL(jenkinsUrl);
    return {
        protocol: url.protocol,
        host: url.hostname,
        port: url.port || (url.protocol === "https:" ? "443" : "80"),
        origin: url.origin
    };
}

export async function LogAccess({
    job_name,
    build_number,
    jenkinsUrl,
    username,
    apiToken
}) {
     console.log(job_name,build_number,jenkinsUrl,username,apiToken)

    const { origin } = extractHost(jenkinsUrl);
    const logUrl = `${origin}/job/${job_name}/${build_number}/consoleText`;
    const pipelineUrl = `${origin}/job/${job_name}/config.xml`;
    try {
        const response = await fetch(logUrl, {
            method: "GET",
            headers: {
                "Authorization":
                    "Basic " + Buffer.from(`${username}:${apiToken}`).toString("base64")
            }
        });
        const script = await getJenkinsPipelineScript(pipelineUrl,username,apiToken);
        console.log("SCRIPT:");
        console.log(script);
        if(!response.ok){
            throw new Error(`Failed to fetch logs: ${response.status}`);
        }
        const logText = await response.text();
        console.log("LOG TEXT:");
        console.log(logText);
        return {
            success: true,
            log: logText,
            script: script
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}