using Lab2.DataAccess;
using Lab2.DataAccess.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Lab4.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GradesController : Controller
    {
        private readonly IGradeRepository _repo;

        public GradesController(IGradeRepository repo)
        {
            _repo = repo;
        }

        [HttpGet("{id}")]
        public ActionResult<Grade> GetGrade(int id)
        {
            var student = _repo.GetById(id);

            if (student == null)
            {
                return NotFound();
            }
            return student;
        }

        [HttpPost]
        public ActionResult<Grade> CreateGrade(Grade grade)
        {
            _repo.Add(grade);
            return CreatedAtAction(nameof(GetGrade), new { id = grade.Id }, grade);
        }
    }
}
