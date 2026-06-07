import axios from "axios";
import { XMLParser } from "fast-xml-parser";

export default async function getJenkinsPipelineScript(pipelineUrl,username,jenkinsToken) {
  const configUrl = pipelineUrl;

  const { data: xmlText } = await axios.get(configUrl, {
    auth: {
      username: username,
      password: jenkinsToken,
    },
  });

  const parser = new XMLParser({
    ignoreAttributes: false,
  });

  const parsed = parser.parse(xmlText);

  const script = parsed["flow-definition"]?.definition?.script;

  if (!script) {
    throw new Error("Pipeline script not found in config.xml");
  }
  return script;
}



