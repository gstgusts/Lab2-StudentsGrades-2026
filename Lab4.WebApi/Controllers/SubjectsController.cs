using Lab2.DataAccess;
using Microsoft.AspNetCore.Mvc;
using Lab2.DataAccess.Interfaces;

namespace Lab4.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SubjectsController : Controller
    {
        private readonly IStudentRepository _repo;

        public SubjectsController(IStudentRepository repo)
        {
            _repo = repo;
        }

        [HttpGet]
        public IEnumerable<Subject> GetSubjects()
        {
            return _repo.GetSubjects();
        }
    }
}
