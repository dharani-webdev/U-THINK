import axios from "axios";

export const searchJSearchJobs = async (
    query: string,
    location: string,
    page: number = 1
) => {
    try {
        console.log("Searching:", query);
        console.log("Location:", location);
        console.log(
            "API KEY EXISTS:",
            !!process.env.RAPIDAPI_KEY
        );

        const response = await axios.get(
            "https://jsearch.p.rapidapi.com/search-v2",
            {
                params: {
                    query: `${query} in ${location}`,
                    page: String(page),
                    num_pages: "1",
                },

                headers: {
                    "X-RapidAPI-Key":
                        process.env.RAPIDAPI_KEY,

                    "X-RapidAPI-Host":
                        "jsearch.p.rapidapi.com",
                },
            }
        );

        console.log(
            "JSearch Status:",
            response.status
        );

        console.log(
            "JSearch Response:",
            response.data
        );

        const jobs = response.data?.data?.jobs || [];
        const totalCount = response.data?.data?.total_count ?? jobs.length;
        return { jobs, totalCount };

    } catch (error: any) {

        console.log(
            "========== JSEARCH ERROR =========="
        );

        console.log(
            "Status:",
            error.response?.status
        );

        console.log(
            "Response:",
            error.response?.data
        );

        console.log(
            "Message:",
            error.message
        );

        console.log(
            "==================================="
        );

        throw new Error(
            error.response?.data?.message ||
            error.message ||
            "JSearch API request failed"
        );
    }
};