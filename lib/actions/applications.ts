const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"


export const updateApplicationsStatus = async (id:string, data:{status:string}) => {
    const response = await fetch(`${BASE_URL}/applications/${id}`, {
        method:'PATCH',
        headers:{
            "Content-Type" : "applications/json"
        },
        body:JSON.stringify(data)
    })
    return response.json()

}